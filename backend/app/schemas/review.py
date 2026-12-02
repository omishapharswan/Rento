import uuid
from datetime import datetime

from pydantic import Field

from app.schemas.shop import CamelModel


class ReviewCreate(CamelModel):
    booking_id: uuid.UUID
    rating: int = Field(ge=1, le=5)
    comment: str | None = Field(default=None, max_length=2000)


class ReviewOut(CamelModel):
    id: uuid.UUID
    shop_id: uuid.UUID
    user_name: str
    rating: int
    comment: str | None = None
    sentiment_label: str | None = None
    sentiment_score: float | None = None
    created_at: datetime
