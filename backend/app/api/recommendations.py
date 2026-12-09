import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.booking import Booking
from app.models.shop import Shop, Vehicle
from app.models.user import User
from app.schemas.recommend import RecommendedVehicleOut
from app.services.recommender import Recommendation, VehicleFeatures, recommend

router = APIRouter(prefix="/recommendations", tags=["recommendations"])

INTEREST_STATUSES = ("pending", "confirmed", "completed")
POPULARITY_STATUSES = ("confirmed", "completed")


def _catalog(db: Session) -> dict[str, tuple[Vehicle, str, str]]:
    rows = db.execute(
        select(Vehicle, Shop.name, Shop.city).join(Shop, Shop.id == Vehicle.shop_id).where(Shop.status == "approved")
    ).all()
    return {str(v.id): (v, name, city) for v, name, city in rows}


def _features(v: Vehicle) -> VehicleFeatures:
    return VehicleFeatures(
        id=str(v.id),
        category=v.category,
        price_per_day=float(v.price_per_day),
        condition=v.condition,
        brand=v.brand,
        is_available=v.is_available,
    )


def _booking_counts(db: Session) -> dict[str, int]:
    stmt = (
        select(Booking.vehicle_id, func.count(Booking.id))
        .where(Booking.status.in_(POPULARITY_STATUSES))
        .group_by(Booking.vehicle_id)
    )
    return {str(vehicle_id): int(n) for vehicle_id, n in db.execute(stmt).all()}


def _to_out(rec: Recommendation, catalog: dict[str, tuple[Vehicle, str, str]]) -> RecommendedVehicleOut:
    v, shop_name, shop_city = catalog[rec.vehicle_id]
    return RecommendedVehicleOut(
        id=v.id,
        name=v.name,
        brand=v.brand,
        model=v.model,
        category=v.category,
        price_per_day=float(v.price_per_day),
        price_per_hour=float(v.price_per_hour) if v.price_per_hour is not None else None,
        condition=v.condition,
        is_available=v.is_available,
        image_url=v.image_url,
        shop_id=v.shop_id,
        shop_name=shop_name,
        shop_city=shop_city,
        score=rec.score,
        method=rec.method,
    )


def _run(db: Session, seed_ids: list[str], limit: int) -> list[RecommendedVehicleOut]:
    catalog = _catalog(db)
    candidates = [_features(v) for v, _, _ in catalog.values()]
    seeds = [_features(catalog[i][0]) for i in seed_ids if i in catalog]
    recs = recommend(candidates, _booking_counts(db), seeds, limit=limit, exclude_ids=frozenset(seed_ids))
    return [_to_out(r, catalog) for r in recs]


@router.get("/popular", response_model=list[RecommendedVehicleOut])
def popular(limit: int = Query(default=6, ge=1, le=24), db: Session = Depends(get_db)):
    return _run(db, [], limit)


@router.get("/similar/{vehicle_id}", response_model=list[RecommendedVehicleOut])
def similar(vehicle_id: uuid.UUID, limit: int = Query(default=4, ge=1, le=24), db: Session = Depends(get_db)):
    if db.get(Vehicle, vehicle_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    return _run(db, [str(vehicle_id)], limit)


@router.get("/for-me", response_model=list[RecommendedVehicleOut])
def for_me(
    limit: int = Query(default=6, ge=1, le=24),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    stmt = (
        select(Booking.vehicle_id)
        .where(Booking.user_id == user.id, Booking.status.in_(INTEREST_STATUSES))
        .distinct()
    )
    seed_ids = [str(vehicle_id) for vehicle_id in db.scalars(stmt).all()]
    return _run(db, seed_ids, limit)
