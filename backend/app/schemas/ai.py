from typing import Literal

from pydantic import Field

from app.schemas.shop import CamelModel, Category


class SmartSearchIn(CamelModel):
    query: str = Field(min_length=2, max_length=300)


class SmartSearchOut(CamelModel):
    category: Category | None = None
    max_price: float | None = None
    city: str | None = None
    days: int | None = None
    hours: int | None = None
    text: str | None = None
    source: Literal["llm", "rules"]
