import uuid
from collections import defaultdict
from datetime import timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select, text
from sqlalchemy.orm import Session, aliased

from app.api.bookings import booking_flags, to_out
from app.api.deps import require_role
from app.core.database import get_db
from app.ml.anomaly import score_booking
from app.models.booking import Booking
from app.models.shop import Shop, Vehicle
from app.models.user import User
from app.schemas.admin import ActivityItem, AdminShopPage, AdminShopRow, InsightsOut, Range, ShopStatusUpdate
from app.schemas.booking import BookingPage, BookingStatus
from app.schemas.ml import SuspiciousBookingOut
from app.schemas.shop import ShopStatus
from app.services import cache, insights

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


DASHBOARD_TTL = 60
INSIGHTS_TTL = 600


def _dashboard(db: Session, admin: User, range_: str) -> dict:
    return cache.get_or_set(
        f"admin:dashboard:{range_}",
        DASHBOARD_TTL,
        lambda: db.execute(text("select public.admin_dashboard(:actor, :range)"), {"actor": admin.id, "range": range_}).scalar_one(),
    )


@router.get("/dashboard")
def dashboard(range: Range = "30d", db: Session = Depends(get_db), admin: User = Depends(require_role("admin"))):
    return _dashboard(db, admin, range)


@router.get("/activity", response_model=list[ActivityItem])
def activity(limit: int = Query(default=15, ge=1, le=50), db: Session = Depends(get_db), admin: User = Depends(require_role("admin"))):
    rows = db.execute(text("select * from public.admin_activity(:actor, :limit)"), {"actor": admin.id, "limit": limit}).mappings().all()
    return [ActivityItem(**r) for r in rows]


@router.get("/insights", response_model=InsightsOut)
def ai_insights(range: Range = "30d", db: Session = Depends(get_db), admin: User = Depends(require_role("admin"))):
    def build():
        summary, source = insights.summarize(_dashboard(db, admin, range))
        return InsightsOut(summary=summary, source=source)

    return cache.get_or_set(f"admin:insights:{range}", INSIGHTS_TTL, build)


@router.get("/shops", response_model=AdminShopPage)
def admin_shops(
    q: str | None = Query(default=None, max_length=100),
    status_filter: ShopStatus | None = Query(default=None, alias="status"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    vehicle_count = select(func.count(Vehicle.id)).where(Vehicle.shop_id == Shop.id).scalar_subquery()
    booking_count = select(func.count(Booking.id)).where(Booking.shop_id == Shop.id).scalar_subquery()
    filters = []
    if q and q.strip():
        like = f"%{q.strip()}%"
        filters.append(or_(Shop.name.ilike(like), Shop.city.ilike(like), User.email.ilike(like), Shop.owner_name.ilike(like)))
    if status_filter:
        filters.append(Shop.status == status_filter)
    base = select(Shop.id).join(User, User.id == Shop.owner_id).where(*filters)
    total = db.scalar(select(func.count()).select_from(base.subquery())) or 0
    rows = db.execute(
        select(Shop.id, Shop.name, Shop.city, Shop.owner_name, User.email, Shop.status, Shop.avg_rating,
               Shop.gst_number, Shop.licence_number, Shop.created_at, vehicle_count, booking_count)
        .join(User, User.id == Shop.owner_id)
        .where(*filters)
        .order_by((Shop.status == "pending").desc(), Shop.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()
    items = [
        AdminShopRow(id=r[0], name=r[1], city=r[2], owner_name=r[3], owner_email=r[4], status=r[5], rating=float(r[6]),
                     gst_number=r[7], licence_number=r[8], created_at=r[9], vehicle_count=r[10], booking_count=r[11])
        for r in rows
    ]
    return AdminShopPage(items=items, total=total, page=page, page_size=page_size)


@router.patch("/shops/{shop_id}/status", response_model=AdminShopRow)
def set_shop_status(
    shop_id: uuid.UUID,
    data: ShopStatusUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    shop = db.get(Shop, shop_id)
    if shop is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shop not found")
    shop.status = data.status
    shop.is_verified = data.status == "approved"
    db.commit()
    cache.invalidate("admin:")
    owner = db.get(User, shop.owner_id)
    return AdminShopRow(
        id=shop.id, name=shop.name, city=shop.city, owner_name=shop.owner_name, owner_email=owner.email if owner else "",
        status=shop.status, rating=float(shop.avg_rating), gst_number=shop.gst_number, licence_number=shop.licence_number,
        created_at=shop.created_at, vehicle_count=len(shop.vehicles),
        booking_count=db.scalar(select(func.count(Booking.id)).where(Booking.shop_id == shop.id)) or 0,
    )


@router.get("/bookings", response_model=BookingPage)
def admin_bookings(
    q: str | None = Query(default=None, max_length=100),
    status_filter: BookingStatus | None = Query(default=None, alias="status"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    renter = aliased(User)
    base = (
        select(Booking)
        .join(renter, renter.id == Booking.user_id)
        .join(Vehicle, Vehicle.id == Booking.vehicle_id)
        .join(Shop, Shop.id == Booking.shop_id)
    )
    if q and q.strip():
        like = f"%{q.strip()}%"
        base = base.where(or_(renter.full_name.ilike(like), renter.email.ilike(like), Vehicle.name.ilike(like), Shop.name.ilike(like)))
    if status_filter:
        base = base.where(Booking.status == status_filter)
    total = db.scalar(select(func.count()).select_from(base.with_only_columns(Booking.id).subquery())) or 0
    rows = db.scalars(base.order_by(Booking.created_at.desc()).offset((page - 1) * page_size).limit(page_size)).all()
    paid, reviewed = booking_flags(db, [b.id for b in rows])
    return BookingPage(items=[to_out(b, paid, reviewed) for b in rows], total=total, page=page, page_size=page_size)
