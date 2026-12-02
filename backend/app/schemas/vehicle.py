from typing import Literal

from pydantic import Field

from app.schemas.shop import CamelModel, Condition


class VehicleUpdate(CamelModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    price_per_day: float | None = Field(default=None, ge=0)
    price_per_hour: float | None = Field(default=None, ge=0)
    condition: Condition | None = None
    is_available: bool | None = None
