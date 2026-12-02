from collections import defaultdict
from datetime import timedelta, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import require_role
from app.core.database import get_db
from app.ml.anomaly import score_booking
from app.models.booking import Booking
from app.models.user import User
from app.schemas.ml import SuspiciousBookingOut

router = APIRouter(prefix="/admin", tags=["admin"])

IST = timezone(timedelta(hours=5, minutes=30))
WINDOW = timedelta(hours=24)


@router.get("/suspicious-bookings", response_model=list[SuspiciousBookingOut])
def suspicious_bookings(
    limit: int = Query(default=200, ge=1, le=1000),
    only_flagged: bool = True,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    recent = db.scalars(select(Booking).order_by(Booking.created_at.desc()).limit(limit)).all()
    if not recent:
        return []

    since = min(b.created_at for b in recent) - WINDOW
    created_by_user = defaultdict(list)
    for user_id, created_at in db.execute(
        select(Booking.user_id, Booking.created_at).where(Booking.created_at >= since)
    ).all():
        created_by_user[user_id].append(created_at)

    results = []
    for b in recent:
        window_count = sum(1 for t in created_by_user[b.user_id] if b.created_at - WINDOW <= t <= b.created_at)
        lead_time = max((b.start_time - b.created_at).total_seconds() / 3600, 0.0)
        duration = (b.end_time - b.start_time).total_seconds() / 3600
        risk = score_booking(lead_time, duration, float(b.total_amount), b.created_at.astimezone(IST).hour, window_count)
        if only_flagged and not risk.is_suspicious:
            continue
        results.append(
            SuspiciousBookingOut(
                booking_id=b.id,
                user_id=b.user_id,
                vehicle_name=b.vehicle_name,
                total_amount=float(b.total_amount),
                created_at=b.created_at,
                user_bookings_24h=window_count,
                risk_score=risk.risk_score,
                is_suspicious=risk.is_suspicious,
                method=risk.method,
            )
        )

    results.sort(key=lambda r: r.risk_score, reverse=True)
    return results
