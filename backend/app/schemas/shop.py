import uuid
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

Category = Literal["bicycle", "scooter", "bike", "car", "suv"]
Condition = Literal["excellent", "good", "fair", "needs_service"]


class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
        protected_namespaces=(),
    )


class VehicleCreate(CamelModel):
    name: str = Field(min_length=2, max_length=150)
    brand: str | None = Field(default=None, max_length=80)
    model: str | None = Field(default=None, max_length=80)
    category: Category
    model_year: int | None = Field(default=None, ge=1980, le=2100)
    price_per_hour: float | None = Field(default=None, ge=0)
    price_per_day: float = Field(ge=0)
    condition: Condition = "good"
    specs: dict = Field(default_factory=dict)


class VehicleOut(CamelModel):
    id: uuid.UUID
    name: str
    brand: str | None = None
    model: str | None = None
    category: Category
    price_per_day: float
    price_per_hour: float | None = None
    condition: Condition
    is_available: bool


class ShopCreate(CamelModel):
    name: str = Field(min_length=2, max_length=150)
    description: str | None = None
    address: str = Field(min_length=3)
    city: str = Field(min_length=2, max_length=100)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    phone: str | None = Field(default=None, max_length=15)


class ShopOut(CamelModel):
    id: uuid.UUID
    name: str
    address: str
    city: str
    distance_km: float = 0.0
    rating: float
    review_count: int
    is_verified: bool
    latitude: float | None = None
    longitude: float | None = None
    vehicles: list[VehicleOut] = []
