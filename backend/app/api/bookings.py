import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.api.shops import get_owned_shop
from app.core.database import get_db
from app.models.booking import Booking
from app.models.payment import Payment
from app.models.review import Review
from app.models.shop import Shop, Vehicle
from app.models.user import User
from app.schemas.booking import BookingCreate, BookingDecision, BookingOut
from app.services import cache
from app.services.kyc import is_kyc_verified
from app.services.pricing import calculate_total

router = APIRouter(prefix="/bookings", tags=["bookings"])

TRANSITIONS = {"accept": ("pending", "confirmed"), "reject": ("pending", "rejected"), "complete": ("confirmed", "completed")}


def _utc(value: datetime) -> datetime:
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)


def to_out(b: Booking, paid: set[uuid.UUID] = frozenset(), reviewed: set[uuid.UUID] = frozenset()) -> BookingOut:
    return BookingOut(
        id=b.id,
        vehicle_id=b.vehicle_id,
        vehicle_name=b.vehicle_name,
        vehicle_category=b.vehicle.category if b.vehicle else None,
        vehicle_image=b.vehicle.image_url if b.vehicle else None,
        shop_id=b.shop_id,
        shop_name=b.shop.name if b.shop else None,
        user_id=b.user_id,
        renter_name=b.user.full_name if b.user else None,
        start_time=b.start_time,
        end_time=b.end_time,
        total_amount=float(b.total_amount),
        status=b.status,
        cancellation_reason=b.cancellation_reason,
        created_at=b.created_at,
        is_paid=b.id in paid,
        is_reviewed=b.id in reviewed,
    )


def booking_flags(db: Session, ids: list[uuid.UUID]) -> tuple[set[uuid.UUID], set[uuid.UUID]]:
    if not ids:
        return set(), set()
    paid = set(db.scalars(select(Payment.booking_id).where(Payment.booking_id.in_(ids), Payment.status == "paid")))
    reviewed = set(db.scalars(select(Review.booking_id).where(Review.booking_id.in_(ids))))
    return paid, reviewed


@router.post("", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(data: BookingCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    start, end = _utc(data.start_time), _utc(data.end_time)
    if start < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Start time is in the past")
    if (end - start).days > 30:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Bookings can be at most 30 days long")

    vehicle = db.get(Vehicle, data.vehicle_id)
    shop = db.get(Shop, vehicle.shop_id) if vehicle else None
    if vehicle is None or shop is None or shop.status != "approved":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    if shop.owner_id == user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot book your own vehicle")
    if not vehicle.is_available:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Vehicle is not available")
    if not is_kyc_verified(db, user.id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Complete ID verification before booking")

    booking = Booking(
        user_id=user.id,
        vehicle_id=vehicle.id,
        shop_id=vehicle.shop_id,
        start_time=start,
        end_time=end,
        total_amount=calculate_total(start, end, vehicle.price_per_day, vehicle.price_per_hour),
        status="pending",
    )
    db.add(booking)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Vehicle already booked for these dates")
    db.refresh(booking)
    cache.invalidate("admin:")
    return to_out(booking)


@router.get("/me", response_model=list[BookingOut])
def my_bookings(
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    stmt = select(Booking).where(Booking.user_id == user.id).order_by(Booking.created_at.desc()).limit(limit)
    rows = db.scalars(stmt).all()
    paid, reviewed = booking_flags(db, [b.id for b in rows])
    return [to_out(b, paid, reviewed) for b in rows]


@router.post("/{booking_id}/cancel", response_model=BookingOut)
def cancel_booking(
    booking_id: uuid.UUID,
    reason: str | None = Query(default=None, max_length=500),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    booking = db.get(Booking, booking_id)
    if booking is None or (booking.user_id != user.id and user.role != "admin"):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    if booking.status not in ("pending", "confirmed"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This booking can no longer be cancelled")
    if _utc(booking.start_time) <= datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Rental already started")
    paid, _ = booking_flags(db, [booking.id])
    if paid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Paid bookings cannot be cancelled online. Contact the shop for a refund.")
    booking.status = "cancelled"
    booking.cancellation_reason = reason
    db.commit()
    db.refresh(booking)
    cache.invalidate("admin:")
    return to_out(booking)


@router.post("/{booking_id}/decision", response_model=BookingOut)
def decide_booking(
    booking_id: uuid.UUID,
    data: BookingDecision,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    booking = db.get(Booking, booking_id)
    if booking is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    get_owned_shop(db, booking.shop_id, user)
    expected, new_status = TRANSITIONS[data.action]
    if booking.status != expected:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Only {expected} bookings can be marked {new_status}")
    booking.status = new_status
    db.commit()
    db.refresh(booking)
    cache.invalidate("admin:")
    paid, reviewed = booking_flags(db, [booking.id])
    return to_out(booking, paid, reviewed)
