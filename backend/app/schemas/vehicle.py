import uuid

from pydantic import Field

from app.schemas.shop import CamelModel, Category, Condition, VehicleOut


class VehicleUpdate(CamelModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    brand: str | None = Field(default=None, max_length=80)
    category: Category | None = None
    price_per_day: float | None = Field(default=None, gt=0, le=1000000)
    price_per_hour: float | None = Field(default=None, ge=0, le=100000)
    condition: Condition | None = None
    is_available: bool | None = None
    image_url: str | None = Field(default=None, max_length=1000)
    location: str | None = Field(default=None, max_length=160)


class VehicleListItem(VehicleOut):
    shop_id: uuid.UUID
    shop_name: str
    shop_city: str
    shop_rating: float
    review_count: int = 0


class VehiclePage(CamelModel):
    items: list[VehicleListItem]
    total: int
    page: int
    page_size: int


class VehicleDetail(VehicleListItem):
    shop_address: str
    shop_phone: str | None = None
    latitude: float | None = None
    longitude: float | None = None


class UploadOut(CamelModel):
    url: str
