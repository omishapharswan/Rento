import uuid
from datetime import datetime
from typing import Literal

from app.schemas.shop import CamelModel, ShopStatus

Range = Literal["today", "7d", "30d", "90d"]


class AdminShopRow(CamelModel):
    id: uuid.UUID
    name: str
    city: str
    owner_name: str | None = None
    owner_email: str
    status: ShopStatus
    vehicle_count: int
    booking_count: int
    rating: float
    gst_number: str | None = None
    licence_number: str | None = None
    created_at: datetime


class AdminShopPage(CamelModel):
    items: list[AdminShopRow]
    total: int
    page: int
    page_size: int


class ShopStatusUpdate(CamelModel):
    status: ShopStatus


class ActivityItem(CamelModel):
    kind: str
    title: str
    detail: str
    at: datetime


class InsightsOut(CamelModel):
    summary: str
    source: Literal["llm", "rules"]
