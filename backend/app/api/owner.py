from datetime import datetime, timedelta, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import func, null, select
from sqlalchemy.orm import Session

from app.api.bookings import booking_flags, to_out
from app.api.deps import require_role
from app.api.shops import _lat, _lng, _to_out
from app.core.database import get_db
from app.models.booking import Booking
from app.models.shop import Shop, Vehicle
from app.models.user import User
from app.schemas.booking import BookingPage
from app.schemas.shop import CamelModel, ShopOut, VehicleCreate, VehicleOut
from app.services import cache

router = APIRouter(prefix="/owner", tags=["owner"])
IST = timezone(timedelta(hours=5, minutes=30))
EARNING = ("confirmed", "completed")


class DayEarning(BaseModel):
    day: str
    amount: float


class OwnerStats(CamelModel):
    pending: int
    confirmed: int
    completed: int
    cancelled: int
    earnings_total: float
    earnings_30d: float = Field(alias="earnings30d")
    vehicles: int
    vehicles_available: int
    last_14_days: list[DayEarning]


def _my_shop(db: Session, user: User) -> Shop | None:
    return db.scalar(select(Shop).where(Shop.owner_id == user.id).order_by(Shop.created_at).limit(1))


def _require_shop(db: Session, user: User) -> Shop:
    shop = _my_shop(db, user)
    if shop is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Register your shop first")
    return shop


@router.get("/shops", response_model=list[ShopOut])
def my_shops(db: Session = Depends(get_db), user: User = Depends(require_role("owner", "admin"))):
    stmt = select(Shop, _lat, _lng, null()).where(Shop.owner_id == user.id).order_by(Shop.created_at)
    return [_to_out(s, la, ln, d) for s, la, ln, d in db.execute(stmt).all()]


@router.post("/vehicles", response_model=VehicleOut, status_code=status.HTTP_201_CREATED)
def add_my_vehicle(data: VehicleCreate, db: Session = Depends(get_db), user: User = Depends(require_role("owner"))):
    shop = _require_shop(db, user)
    vehicle = Vehicle(shop_id=shop.id, **data.model_dump())
    if not vehicle.location:
        vehicle.location = shop.address
    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)
    cache.invalidate("admin:")
    return VehicleOut.model_validate(vehicle)


@router.get("/bookings", response_model=BookingPage)
def my_shop_bookings(
    status_filter: Literal["pending", "confirmed", "completed", "rejected", "cancelled"] | None = Query(default=None, alias="status"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    user: User = Depends(require_role("owner")),
):
    shop = _my_shop(db, user)
    if shop is None:
        return BookingPage(items=[], total=0, page=page, page_size=page_size)
    filters = [Booking.shop_id == shop.id]
    if status_filter:
        filters.append(Booking.status == status_filter)
    total = db.scalar(select(func.count(Booking.id)).where(*filters)) or 0
    rows = db.scalars(
        select(Booking).where(*filters).order_by(Booking.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    ).all()
    paid, reviewed = booking_flags(db, [b.id for b in rows])
    return BookingPage(items=[to_out(b, paid, reviewed) for b in rows], total=total, page=page, page_size=page_size)


@router.get("/stats", response_model=OwnerStats)
def my_stats(db: Session = Depends(get_db), user: User = Depends(require_role("owner"))):
    shop = _my_shop(db, user)
    empty_days = [
        DayEarning(day=(datetime.now(IST).date() - timedelta(days=i)).isoformat(), amount=0) for i in range(13, -1, -1)
    ]
    if shop is None:
        return OwnerStats(pending=0, confirmed=0, completed=0, cancelled=0, earnings_total=0, earnings_30d=0,
                          vehicles=0, vehicles_available=0, last_14_days=empty_days)

    counts = dict(db.execute(select(Booking.status, func.count()).where(Booking.shop_id == shop.id).group_by(Booking.status)).all())
    since_30 = datetime.now(timezone.utc) - timedelta(days=30)
    earned = Booking.status.in_(EARNING)
    total = db.scalar(select(func.coalesce(func.sum(Booking.total_amount), 0)).where(Booking.shop_id == shop.id, earned))
    recent = db.scalar(select(func.coalesce(func.sum(Booking.total_amount), 0)).where(
        Booking.shop_id == shop.id, earned, Booking.start_time >= since_30))
    day = func.date(func.timezone("Asia/Kolkata", Booking.start_time))
    by_day = {
        d.isoformat(): float(a)
        for d, a in db.execute(
            select(day, func.sum(Booking.total_amount))
            .where(Booking.shop_id == shop.id, earned, Booking.start_time >= datetime.now(timezone.utc) - timedelta(days=14))
            .group_by(day)
        ).all()
    }
    vehicle_total, vehicle_available = db.execute(
        select(func.count(Vehicle.id), func.count(Vehicle.id).filter(Vehicle.is_available.is_(True))).where(Vehicle.shop_id == shop.id)
    ).one()
    return OwnerStats(
        pending=counts.get("pending", 0),
        confirmed=counts.get("confirmed", 0),
        completed=counts.get("completed", 0),
        cancelled=counts.get("cancelled", 0),
        earnings_total=float(total),
        earnings_30d=float(recent),
        vehicles=vehicle_total,
        vehicles_available=vehicle_available,
        last_14_days=[DayEarning(day=d.day, amount=by_day.get(d.day, 0)) for d in empty_days],
    )
