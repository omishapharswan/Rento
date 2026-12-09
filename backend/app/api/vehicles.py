import uuid
from typing import Literal

from fastapi import APIRouter, Depends, File, HTTPException, Query, Response, UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, lazyload

from app.api.deps import require_role
from app.api.shops import _lat, _lng
from app.core.database import get_db
from app.models.shop import Shop, Vehicle
from app.models.user import User
from app.schemas.shop import Category, VehicleOut
from app.schemas.vehicle import UploadOut, VehicleDetail, VehicleListItem, VehiclePage, VehicleUpdate
from app.services import storage

router = APIRouter(prefix="/vehicles", tags=["vehicles"])

Sort = Literal["recommended", "price_asc", "price_desc", "rating", "newest"]
SORTS = {
    "recommended": (Vehicle.is_available.desc(), Shop.avg_rating.desc(), Vehicle.created_at.desc()),
    "price_asc": (Vehicle.price_per_day.asc(),),
    "price_desc": (Vehicle.price_per_day.desc(),),
    "rating": (Shop.avg_rating.desc(), Vehicle.price_per_day.asc()),
    "newest": (Vehicle.created_at.desc(),),
}


def _item(v: Vehicle, s: Shop) -> dict:
    return {
        **VehicleOut.model_validate(v).model_dump(),
        "shop_id": s.id,
        "shop_name": s.name,
        "shop_city": s.city,
        "shop_rating": float(s.avg_rating),
        "review_count": s.review_count,
    }


def _get_owned_vehicle(db: Session, vehicle_id: uuid.UUID, user: User) -> Vehicle:
    vehicle = db.get(Vehicle, vehicle_id)
    if vehicle is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    shop = db.get(Shop, vehicle.shop_id)
    if shop is None or (shop.owner_id != user.id and user.role != "admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your vehicle")
    return vehicle


@router.get("", response_model=VehiclePage)
def search_vehicles(
    q: str | None = Query(default=None, max_length=100),
    category: Category | None = None,
    city: str | None = Query(default=None, max_length=100),
    max_price: float | None = Query(default=None, gt=0),
    min_price: float | None = Query(default=None, ge=0),
    available_only: bool = False,
    sort: Sort = "recommended",
    page: int = Query(default=1, ge=1, le=500),
    page_size: int = Query(default=12, ge=1, le=48),
    db: Session = Depends(get_db),
):
    filters = [Shop.status == "approved"]
    if q and q.strip():
        like = f"%{q.strip()}%"
        filters.append(Vehicle.name.ilike(like) | Vehicle.brand.ilike(like) | Shop.name.ilike(like))
    if category:
        filters.append(Vehicle.category == category)
    if city and city.strip():
        filters.append(Shop.city.ilike(city.strip()))
    if max_price is not None:
        filters.append(Vehicle.price_per_day <= max_price)
    if min_price is not None:
        filters.append(Vehicle.price_per_day >= min_price)
    if available_only:
        filters.append(Vehicle.is_available.is_(True))

    base = select(Vehicle, Shop).join(Shop, Shop.id == Vehicle.shop_id).where(*filters).options(lazyload(Shop.vehicles))
    total = db.scalar(select(func.count()).select_from(base.subquery())) or 0
    rows = db.execute(base.order_by(*SORTS[sort], Vehicle.id).offset((page - 1) * page_size).limit(page_size)).all()
    return VehiclePage(
        items=[VehicleListItem(**_item(v, s)) for v, s in rows],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/cities", response_model=list[str])
def cities(db: Session = Depends(get_db)):
    stmt = select(Shop.city).where(Shop.status == "approved").distinct().order_by(Shop.city)
    return list(db.scalars(stmt).all())


@router.post("/upload-image", response_model=UploadOut, status_code=status.HTTP_201_CREATED)
async def upload_image(file: UploadFile = File(...), user: User = Depends(require_role("owner", "admin"))):
    if file.content_type not in storage.ALLOWED_TYPES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Use a JPG, PNG or WebP image")
    content = await file.read(storage.MAX_BYTES + 1)
    if len(content) > storage.MAX_BYTES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Image must be 3 MB or smaller")
    try:
        url = storage.upload_vehicle_image(content, file.content_type, user.id)
    except storage.StorageError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc))
    return UploadOut(url=url)


@router.get("/{vehicle_id}", response_model=VehicleDetail)
def get_vehicle(vehicle_id: uuid.UUID, db: Session = Depends(get_db)):
    row = db.execute(
        select(Vehicle, Shop, _lat, _lng)
        .join(Shop, Shop.id == Vehicle.shop_id)
        .where(Vehicle.id == vehicle_id, Shop.status == "approved")
        .options(lazyload(Shop.vehicles))
    ).first()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    v, s, lat, lng = row
    return VehicleDetail(**_item(v, s), shop_address=s.address, shop_phone=s.phone, latitude=lat, longitude=lng)


@router.patch("/{vehicle_id}", response_model=VehicleOut)
def update_vehicle(
    vehicle_id: uuid.UUID,
    data: VehicleUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("owner", "admin")),
):
    vehicle = _get_owned_vehicle(db, vehicle_id, user)
    nullable = {"price_per_hour", "image_url", "location", "brand"}
    for field, value in data.model_dump(exclude_unset=True).items():
        if value is not None or field in nullable:
            setattr(vehicle, field, value)
    db.commit()
    db.refresh(vehicle)
    return VehicleOut.model_validate(vehicle)


@router.delete("/{vehicle_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_vehicle(
    vehicle_id: uuid.UUID,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("owner", "admin")),
):
    vehicle = _get_owned_vehicle(db, vehicle_id, user)
    db.delete(vehicle)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This vehicle has bookings. Mark it unavailable instead of deleting.",
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
