from typing import Literal

from pydantic import Field

from app.schemas.shop import CamelModel

KycState = Literal["not_started", "pending", "verified", "rejected"]


class KycConfirm(CamelModel):
    code: str = Field(min_length=4, max_length=12)


class KycStatusOut(CamelModel):
    status: KycState
    sandbox_hint: str | None = None
