import hashlib
import hmac
import uuid
from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

import httpx
from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
ORDERS_URL = "https://api.razorpay.com/v1/orders"
MOCK_PREFIX = "order_mock_"


class _RazorpayEnv(BaseSettings):
    model_config = SettingsConfigDict(env_file=str(ENV_FILE), extra="ignore")

    razorpay_key_id: str | None = None
    razorpay_key_secret: str | None = None


@dataclass(frozen=True)
class RazorpayConfig:
    key_id: str
    key_secret: str


def get_config() -> RazorpayConfig | None:
    env = _RazorpayEnv()
    if env.razorpay_key_id and env.razorpay_key_secret:
        return RazorpayConfig(key_id=env.razorpay_key_id, key_secret=env.razorpay_key_secret)
    return None


def to_paise(amount: Decimal | float | str) -> int:
    return int((Decimal(str(amount)) * 100).to_integral_value(rounding=ROUND_HALF_UP))


def create_order(config: RazorpayConfig, amount_paise: int, receipt: str) -> dict:
    response = httpx.post(
        ORDERS_URL,
        auth=(config.key_id, config.key_secret),
        json={"amount": amount_paise, "currency": "INR", "receipt": receipt},
        timeout=15.0,
    )
    response.raise_for_status()
    return response.json()


def create_mock_order() -> dict:
    return {"id": f"{MOCK_PREFIX}{uuid.uuid4().hex[:14]}"}


def is_mock_order(order_id: str) -> bool:
    return order_id.startswith(MOCK_PREFIX)


def compute_signature(order_id: str, payment_id: str, secret: str) -> str:
    message = f"{order_id}|{payment_id}".encode("utf-8")
    return hmac.new(secret.encode("utf-8"), message, hashlib.sha256).hexdigest()


def verify_signature(order_id: str, payment_id: str, signature: str, secret: str) -> bool:
    expected = compute_signature(order_id, payment_id, secret)
    return hmac.compare_digest(expected.encode("utf-8"), signature.encode("utf-8"))