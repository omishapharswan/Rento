import uuid

import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.booking import Booking
from app.models.payment import Payment
from app.models.user import User
from app.schemas.payment import OrderCreate, OrderOut, PaymentOut, PaymentVerify
from app.services import payments as payment_service

router = APIRouter(prefix="/payments", tags=["payments"])


def _own_booking(db: Session, booking_id: uuid.UUID, user: User) -> Booking:
    booking = db.get(Booking, booking_id)
    if booking is None or booking.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    return booking


def _is_paid(db: Session, booking_id: uuid.UUID) -> bool:
    stmt = select(Payment.id).where(Payment.booking_id == booking_id, Payment.status == "paid").limit(1)
    return db.scalar(stmt) is not None


@router.post("/order", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(data: OrderCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    # No Razorpay keys configured -> demo mode with a fake (mock) order. Real keys -> real gateway.
    config = payment_service.get_config()
    mock = config is None

    booking = _own_booking(db, data.booking_id, user)
    if booking.status != "confirmed":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You can pay after the shop accepts your booking")
    if _is_paid(db, booking.id):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This booking is already paid")

    amount_paise = payment_service.to_paise(booking.total_amount)
    if mock:
        order = payment_service.create_mock_order()
        key_id = "mock"
    else:
        try:
            order = payment_service.create_order(config, amount_paise, receipt=str(booking.id))
        except httpx.HTTPError:
            raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Payment gateway error. Please try again.")
        key_id = config.key_id

    db.add(
        Payment(
            booking_id=booking.id,
            razorpay_order_id=order["id"],
            amount=booking.total_amount,
            currency="INR",
            status="created",
        )
    )
    db.commit()
    return OrderOut(
        order_id=order["id"],
        amount=amount_paise,
        currency="INR",
        key_id=key_id,
        booking_id=booking.id,
        mock=mock,
    )


@router.post("/verify", response_model=PaymentOut)
def verify_payment(data: PaymentVerify, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    config = payment_service.get_config()

    payment = db.scalar(select(Payment).where(Payment.razorpay_order_id == data.razorpay_order_id))
    if payment is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    booking = _own_booking(db, payment.booking_id, user)

    if payment.status == "paid":
        return PaymentOut(booking_id=booking.id, status="paid")

    if config is None:
        # Demo mode: only orders created by the mock gateway can be completed.
        if not payment_service.is_mock_order(data.razorpay_order_id):
            raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Payments are not configured")
    elif not payment_service.verify_signature(
        data.razorpay_order_id, data.razorpay_payment_id, data.razorpay_signature, config.key_secret
    ):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Payment signature mismatch")

    payment.status = "paid"
    payment.razorpay_payment_id = data.razorpay_payment_id
    payment.razorpay_signature = data.razorpay_signature
    db.commit()
    return PaymentOut(booking_id=booking.id, status="paid")


@router.get("/paid", response_model=list[uuid.UUID])
def paid_booking_ids(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    stmt = (
        select(Payment.booking_id)
        .join(Booking, Booking.id == Payment.booking_id)
        .where(Booking.user_id == user.id, Payment.status == "paid")
    )
    return list(db.scalars(stmt).all())