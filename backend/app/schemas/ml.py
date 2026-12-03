import uuid
from datetime import datetime

from pydantic import Field

from app.schemas.shop import CamelModel, ShopOut


class ShopRankOut(ShopOut):
    rank_score: float


class SuspiciousBookingOut(CamelModel):
    booking_id: uuid.UUID
    user_id: uuid.UUID
    vehicle_name: str
    total_amount: float
    created_at: datetime
    user_bookings_24h: int = Field(alias="userBookings24h")
    risk_score: float
    is_suspicious: bool
    method: str
