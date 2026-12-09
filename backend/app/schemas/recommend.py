import uuid
from typing import Literal

from app.schemas.shop import VehicleOut


class RecommendedVehicleOut(VehicleOut):
    shop_id: uuid.UUID
    shop_name: str
    shop_city: str
    score: float
    method: Literal["hybrid", "popularity"]
