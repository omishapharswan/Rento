import datetime as dt
from typing import Literal

from app.schemas.shop import CamelModel, Category


class DemandPointOut(CamelModel):
    day: dt.date
    category: Category
    expected_bookings: float
    level: Literal["low", "normal", "high"]
    method: Literal["gradient_boosting", "rules"]
