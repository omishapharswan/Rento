import uuid
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

Category = Literal["bicycle", "scooter", "bike", "car", "suv"]
Condition = Literal["excellent", "good", "fair", "needs_service"]
ShopStatus = Literal["pending", "approved", "suspended"]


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
    price_per_hour: float | None = Field(default=None, ge=0, le=100000)
    price_per_day: float = Field(gt=0, le=1000000)
    condition: Condition = "good"
    is_available: bool = True
    image_url: str | None = Field(default=None, max_length=1000)
    location: str | None = Field(default=None, max_length=160)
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
    image_url: str | None = None
    location: str | None = None


class ShopCreate(CamelModel):
    name: str = Field(min_length=2, max_length=150)
    owner_name: str | None = Field(default=None, max_length=120)
    description: str | None = Field(default=None, max_length=1000)
    address: str = Field(min_length=3, max_length=300)
    city: str = Field(min_length=2, max_length=100)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    phone: str | None = Field(default=None, max_length=15)
    id_number: str | None = Field(default=None, max_length=20)
    licence_number: str | None = Field(default=None, max_length=40)
    gst_number: str | None = Field(default=None, max_length=20)


class ShopOut(CamelModel):
    id: uuid.UUID
    name: str
    address: str
    city: str
    distance_km: float = 0.0
    rating: float
    review_count: int
    is_verified: bool
    status: ShopStatus = "approved"
    phone: str | None = None
    owner_name: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    vehicles: list[VehicleOut] = []
