import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.booking import Booking
from app.models.payment import Payment
from app.models.shop import Shop, Vehicle
from app.models.user import User
from app.schemas.booking import BookingCreate, BookingDecision, BookingOut
from app.services.kyc import is_kyc_verified
from app.services.pricing import calculate_total

router = APIRouter(prefix="/bookings", tags=["bookings"])


def _utc(value: datetime) -> datetime:
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)


def _get_owned_shop(db: Session, shop_id: uuid.UUID, user: User) -> Shop:
    shop = db.get(Shop, shop_id)
    if shop is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shop not found")
    if shop.owner_id != user.id and user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your shop")
    return shop


@router.post("", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(data: BookingCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    start, end = _utc(data.start_time), _utc(data.end_time)
    if start < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Start time is in the past")

    if not is_kyc_verified(db, user.id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Complete KYC verification before booking")
    vehicle = db.get(Vehicle, data.vehicle_id)
    if vehicle is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    if not vehicle.is_available:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Vehicle is not available")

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
    return booking


@router.get("/me", response_model=list[BookingOut])
def my_bookings(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    stmt = select(Booking).where(Booking.user_id == user.id).order_by(Booking.created_at.desc())
    return db.scalars(stmt).all()


@router.get("/shop/{shop_id}", response_model=list[BookingOut])
def shop_bookings(shop_id: uuid.UUID, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _get_owned_shop(db, shop_id, user)
    stmt = select(Booking).where(Booking.shop_id == shop_id).order_by(Booking.created_at.desc())
    return db.scalars(stmt).all()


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
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Booking cannot be cancelled")
    if _utc(booking.start_time) <= datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Rental already started")
    if db.scalar(select(Payment.id).where(Payment.booking_id == booking.id, Payment.status == "paid").limit(1)):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Paid bookings cannot be cancelled online. Contact the shop for a refund.")
    booking.status = "cancelled"
    booking.cancellation_reason = reason
    db.commit()
    db.refresh(booking)
    return booking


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
    _get_owned_shop(db, booking.shop_id, user)
    if booking.status != "pending":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only pending bookings can be decided")
    booking.status = "confirmed" if data.action == "accept" else "rejected"
    db.commit()
    db.refresh(booking)
    return booking




