import uuid
from datetime import datetime
from typing import Literal

from pydantic import model_validator

from app.schemas.shop import CamelModel

BookingStatus = Literal["pending", "confirmed", "rejected", "cancelled", "completed"]


class BookingCreate(CamelModel):
    vehicle_id: uuid.UUID
    start_time: datetime
    end_time: datetime

    @model_validator(mode="after")
    def check_range(self):
        if self.end_time <= self.start_time:
            raise ValueError("end_time must be after start_time")
        return self


class BookingDecision(CamelModel):
    action: Literal["accept", "reject", "complete"]


class BookingOut(CamelModel):
    id: uuid.UUID
    vehicle_id: uuid.UUID
    vehicle_name: str
    vehicle_category: str | None = None
    vehicle_image: str | None = None
    shop_id: uuid.UUID
    shop_name: str | None = None
    user_id: uuid.UUID
    renter_name: str | None = None
    start_time: datetime
    end_time: datetime
    total_amount: float
    status: BookingStatus
    cancellation_reason: str | None = None
    created_at: datetime
    is_paid: bool = False
    is_reviewed: bool = False


class BookingPage(CamelModel):
    items: list[BookingOut]
    total: int
    page: int
    page_size: int
