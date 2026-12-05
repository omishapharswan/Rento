import uuid

from pydantic import Field

from app.schemas.shop import CamelModel


class OrderCreate(CamelModel):
    booking_id: uuid.UUID


class OrderOut(CamelModel):
    order_id: str
    amount: int
    currency: str
    key_id: str
    booking_id: uuid.UUID
    mock: bool = False


class PaymentVerify(CamelModel):
    razorpay_order_id: str = Field(min_length=5, max_length=64)
    razorpay_payment_id: str = Field(min_length=5, max_length=64)
    razorpay_signature: str = Field(min_length=10, max_length=256)


class PaymentOut(CamelModel):
    booking_id: uuid.UUID
    status: str