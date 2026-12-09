import uuid
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from geoalchemy2 import Geography, Geometry, WKTElement
from sqlalchemy import cast, func, null, select
from sqlalchemy.orm import Session

from app.api.deps import require_role
from app.core.database import get_db
from app.models.shop import Shop, Vehicle
from app.models.user import User
from app.schemas.shop import ShopCreate, ShopOut, VehicleCreate, VehicleOut
from app.services import cache
from app.services.cities import coords_for

router = APIRouter(prefix="/shops", tags=["shops"])

_geom = cast(Shop.location, Geometry)
_lat = func.ST_Y(_geom)
_lng = func.ST_X(_geom)


def _to_out(shop: Shop, lat: float | None, lng: float | None, dist_m: float | None) -> ShopOut:
    return ShopOut(
        id=shop.id,
        name=shop.name,
        address=shop.address,
        city=shop.city,
        distance_km=round(dist_m / 1000, 1) if dist_m is not None else 0.0,
        rating=float(shop.avg_rating),
        review_count=shop.review_count,
        is_verified=shop.status == "approved",
        status=shop.status,
        phone=shop.phone,
        owner_name=shop.owner_name,
        latitude=lat,
        longitude=lng,
        vehicles=[VehicleOut.model_validate(v) for v in sorted(shop.vehicles, key=lambda v: v.created_at)],
    )


def get_owned_shop(db: Session, shop_id: uuid.UUID, user: User) -> Shop:
    shop = db.get(Shop, shop_id)
    if shop is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shop not found")
    if shop.owner_id != user.id and user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your shop")
    return shop


@router.get("", response_model=list[ShopOut])
def list_shops(
    lat: float | None = Query(default=None, ge=-90, le=90),
    lng: float | None = Query(default=None, ge=-180, le=180),
    radius_km: float = Query(default=25, gt=0, le=500),
    q: str | None = Query(default=None, max_length=100),
    category: Literal["bicycle", "scooter", "bike", "car", "suv"] | None = None,
    db: Session = Depends(get_db),
):
    if lat is not None and lng is not None:
        point = cast(func.ST_SetSRID(func.ST_MakePoint(lng, lat), 4326), Geography)
        dist = func.ST_Distance(Shop.location, point)
        stmt = (
            select(Shop, _lat, _lng, dist)
            .where(func.ST_DWithin(Shop.location, point, radius_km * 1000))
            .order_by(dist)
        )
    else:
        stmt = select(Shop, _lat, _lng, null()).order_by(Shop.avg_rating.desc())

    stmt = stmt.where(Shop.status == "approved")
    if q and q.strip():
        like = f"%{q.strip()}%"
        stmt = stmt.where(Shop.name.ilike(like) | Shop.city.ilike(like) | Shop.vehicles.any(Vehicle.name.ilike(like)))
    if category:
        stmt = stmt.where(Shop.vehicles.any(Vehicle.category == category))

    return [_to_out(s, la, ln, d) for s, la, ln, d in db.execute(stmt).all()]


@router.get("/{shop_id}", response_model=ShopOut)
def get_shop(shop_id: uuid.UUID, db: Session = Depends(get_db)):
    row = db.execute(
        select(Shop, _lat, _lng, null()).where(Shop.id == shop_id, Shop.status == "approved")
    ).first()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shop not found")
    return _to_out(*row)


@router.post("", response_model=ShopOut, status_code=status.HTTP_201_CREATED)
def create_shop(data: ShopCreate, db: Session = Depends(get_db), user: User = Depends(require_role("owner", "admin"))):
    if user.role == "owner" and db.scalar(select(Shop.id).where(Shop.owner_id == user.id).limit(1)):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="You already have a shop")
    if data.latitude is not None and data.longitude is not None:
        lat, lng = data.latitude, data.longitude
    else:
        lat, lng = coords_for(data.city)
    digits = "".join(ch for ch in (data.id_number or "") if ch.isdigit())
    shop = Shop(
        owner_id=user.id,
        name=data.name.strip(),
        owner_name=(data.owner_name or user.full_name).strip(),
        description=data.description,
        address=data.address.strip(),
        city=data.city.strip().title(),
        phone=data.phone,
        kyc_id_last4=digits[-4:] or None,
        licence_number=data.licence_number,
        gst_number=data.gst_number.upper() if data.gst_number else None,
        location=WKTElement(f"POINT({lng} {lat})", srid=4326),
        status="pending",
    )
    db.add(shop)
    db.commit()
    db.refresh(shop)
    cache.invalidate("admin:")
    return _to_out(shop, lat, lng, None)


@router.post("/{shop_id}/vehicles", response_model=VehicleOut, status_code=status.HTTP_201_CREATED)
def add_vehicle(
    shop_id: uuid.UUID,
    data: VehicleCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("owner", "admin")),
):
    shop = get_owned_shop(db, shop_id, user)
    vehicle = Vehicle(shop_id=shop.id, **data.model_dump())
    if not vehicle.location:
        vehicle.location = shop.address
    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)
    return VehicleOut.model_validate(vehicle)
