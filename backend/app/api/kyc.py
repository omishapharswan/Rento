from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.kyc import KycVerification
from app.models.user import User
from app.schemas.kyc import KycConfirm, KycStatusOut
from app.services.kyc import get_provider

router = APIRouter(prefix="/kyc", tags=["kyc"])


def _latest(db: Session, user_id) -> KycVerification | None:
    stmt = (
        select(KycVerification)
        .where(KycVerification.user_id == user_id)
        .order_by(KycVerification.created_at.desc())
        .limit(1)
    )
    return db.scalars(stmt).first()


@router.get("/status", response_model=KycStatusOut)
def kyc_status(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = _latest(db, user.id)
    if row is None:
        return KycStatusOut(status="not_started")
    hint = get_provider().hint if row.status == "pending" else None
    return KycStatusOut(status=row.status, sandbox_hint=hint)


@router.post("/start", response_model=KycStatusOut)
def start_kyc(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = _latest(db, user.id)
    if row is not None and row.status == "verified":
        return KycStatusOut(status="verified")
    provider = get_provider()
    reference = provider.start(str(user.id))
    if row is None:
        row = KycVerification(user_id=user.id, status="pending", provider=provider.name, provider_ref=reference)
        db.add(row)
    else:
        row.status = "pending"
        row.provider = provider.name
        row.provider_ref = reference
    db.commit()
    return KycStatusOut(status="pending", sandbox_hint=provider.hint)


@router.post("/confirm", response_model=KycStatusOut)
def confirm_kyc(data: KycConfirm, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = _latest(db, user.id)
    if row is None or row.status != "pending" or not row.provider_ref:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Start verification first")
    if not get_provider().confirm(row.provider_ref, data.code):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid verification code")
    row.status = "verified"
    row.verified_at = datetime.now(timezone.utc)
    db.commit()
    return KycStatusOut(status="verified")
