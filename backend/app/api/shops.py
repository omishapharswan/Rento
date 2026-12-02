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
        is_verified=shop.is_verified,
        latitude=lat,
        longitude=lng,
        vehicles=[VehicleOut.model_validate(v) for v in shop.vehicles],
    )


@router.get("", response_model=list[ShopOut])
def list_shops(
    lat: float | None = Query(default=None, ge=-90, le=90),
    lng: float | None = Query(default=None, ge=-180, le=180),
    radius_km: float = Query(default=25, gt=0, le=500),
    q: str | None = None,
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

    if q and q.strip():
        like = f"%{q.strip()}%"
        stmt = stmt.where(Shop.name.ilike(like) | Shop.vehicles.any(Vehicle.name.ilike(like)))
    if category:
        stmt = stmt.where(Shop.vehicles.any(Vehicle.category == category))

    return [_to_out(s, la, ln, d) for s, la, ln, d in db.execute(stmt).all()]


@router.get("/{shop_id}", response_model=ShopOut)
def get_shop(shop_id: uuid.UUID, db: Session = Depends(get_db)):
    row = db.execute(select(Shop, _lat, _lng, null()).where(Shop.id == shop_id)).first()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shop not found")
    return _to_out(*row)


@router.post("", response_model=ShopOut, status_code=status.HTTP_201_CREATED)
def create_shop(data: ShopCreate, db: Session = Depends(get_db), user: User = Depends(require_role("owner", "admin"))):
    shop = Shop(
        owner_id=user.id,
        name=data.name,
        description=data.description,
        address=data.address,
        city=data.city,
        phone=data.phone,
        location=WKTElement(f"POINT({data.longitude} {data.latitude})", srid=4326),
    )
    db.add(shop)
    db.commit()
    db.refresh(shop)
    return _to_out(shop, data.latitude, data.longitude, None)


@router.post("/{shop_id}/vehicles", response_model=VehicleOut, status_code=status.HTTP_201_CREATED)
def add_vehicle(
    shop_id: uuid.UUID,
    data: VehicleCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("owner", "admin")),
):
    shop = db.get(Shop, shop_id)
    if shop is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shop not found")
    if shop.owner_id != user.id and user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your shop")
    vehicle = Vehicle(shop_id=shop.id, **data.model_dump())
    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)
    return VehicleOut.model_validate(vehicle)
