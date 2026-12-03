import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import require_role
from app.core.database import get_db
from app.ml.demand import DemandPoint, forecast
from app.models.shop import Shop
from app.models.user import User
from app.schemas.forecast import DemandPointOut
from app.schemas.shop import Category

router = APIRouter(prefix="/forecast", tags=["forecast"])

IST = timezone(timedelta(hours=5, minutes=30))


def _today():
    return datetime.now(IST).date()


def _out(p: DemandPoint) -> DemandPointOut:
    return DemandPointOut(
        day=p.day,
        category=p.category,
        expected_bookings=p.expected_bookings,
        level=p.level,
        method=p.method,
    )


@router.get("/demand", response_model=list[DemandPointOut])
def category_demand(
    category: Category,
    days: int = Query(default=14, ge=1, le=60),
    user: User = Depends(require_role("owner", "admin")),
):
    return [_out(p) for p in forecast(category, _today(), days)]


@router.get("/shop/{shop_id}", response_model=list[DemandPointOut])
def shop_demand(
    shop_id: uuid.UUID,
    days: int = Query(default=14, ge=1, le=60),
    db: Session = Depends(get_db),
    user: User = Depends(require_role("owner", "admin")),
):
    shop = db.get(Shop, shop_id)
    if shop is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shop not found")
    if shop.owner_id != user.id and user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your shop")

    start = _today()
    points: list[DemandPoint] = []
    for category in sorted({v.category for v in shop.vehicles}):
        points.extend(forecast(category, start, days))
    points.sort(key=lambda p: (p.day, p.category))
    return [_out(p) for p in points]
