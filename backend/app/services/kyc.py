import secrets
from abc import ABC, abstractmethod

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.kyc import KycVerification


class KycProvider(ABC):
    """Interface for identity verification providers.
    Production: DigiLocker via an authorised aggregator. Consent happens at the provider,
    so Aadhaar numbers and documents never reach this backend."""

    name: str
    hint: str | None = None

    @abstractmethod
    def start(self, user_id: str) -> str:
        """Begins a verification session and returns the provider reference."""

    @abstractmethod
    def confirm(self, reference: str, code: str) -> bool:
        """Returns True if the provider confirms the verification."""


class MockKycProvider(KycProvider):
    """Sandbox provider for development and the capstone demo."""

    name = "mock"
    SANDBOX_CODE = "123456"
    hint = f"Sandbox mode: enter code {SANDBOX_CODE}"

    def start(self, user_id: str) -> str:
        return f"MOCK-{secrets.token_hex(6)}"

    def confirm(self, reference: str, code: str) -> bool:
        if not reference.startswith("MOCK-"):
            return False
        return secrets.compare_digest(code.strip().encode(), self.SANDBOX_CODE.encode())


def get_provider() -> KycProvider:
    return MockKycProvider()


def is_kyc_verified(db: Session, user_id) -> bool:
    stmt = (
        select(KycVerification.id)
        .where(KycVerification.user_id == user_id, KycVerification.status == "verified")
        .limit(1)
    )
    return db.scalar(stmt) is not None
