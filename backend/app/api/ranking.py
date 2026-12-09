from fastapi import APIRouter, Depends, Query
from geoalchemy2 import Geography
from sqlalchemy import cast, func, null, select
from sqlalchemy.orm import Session

from app.api.shops import _lat, _lng, _to_out
from app.core.database import get_db
from app.models.booking import Booking
from app.models.review import Review
from app.models.shop import Shop
from app.schemas.ml import ShopRankOut
from app.services.ranking import DEFAULT_PRIOR_MEAN, cancellation_rate, rank_score

router = APIRouter(prefix="/ranking", tags=["ranking"])


@router.get("/shops", response_model=list[ShopRankOut])
def ranked_shops(
    lat: float | None = Query(default=None, ge=-90, le=90),
    lng: float | None = Query(default=None, ge=-180, le=180),
    radius_km: float = Query(default=25, gt=0, le=500),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    if lat is not None and lng is not None:
        point = cast(func.ST_SetSRID(func.ST_MakePoint(lng, lat), 4326), Geography)
        dist = func.ST_Distance(Shop.location, point)
        stmt = select(Shop, _lat, _lng, dist).where(func.ST_DWithin(Shop.location, point, radius_km * 1000))
    else:
        stmt = select(Shop, _lat, _lng, null())
    rows = db.execute(stmt.where(Shop.status == "approved")).all()
    if not rows:
        return []

    sentiment = {
        shop_id: float(avg)
        for shop_id, avg in db.execute(
            select(Review.shop_id, func.avg(Review.sentiment_score)).group_by(Review.shop_id)
        ).all()
        if avg is not None
    }
    booking_counts = {
        shop_id: (int(total), int(cancelled))
        for shop_id, total, cancelled in db.execute(
            select(
                Booking.shop_id,
                func.count(Booking.id),
                func.count(Booking.id).filter(Booking.status == "cancelled"),
            ).group_by(Booking.shop_id)
        ).all()
    }

    total_reviews = sum(shop.review_count for shop, _, _, _ in rows)
    prior_mean = (
        sum(float(shop.avg_rating) * shop.review_count for shop, _, _, _ in rows) / total_reviews
        if total_reviews
        else DEFAULT_PRIOR_MEAN
    )

    results = []
    for shop, la, ln, d in rows:
        total, cancelled = booking_counts.get(shop.id, (0, 0))
        score = rank_score(
            float(shop.avg_rating),
            shop.review_count,
            sentiment.get(shop.id),
            cancellation_rate(cancelled, total),
            prior_mean,
        )
        out = _to_out(shop, la, ln, d)
        results.append(ShopRankOut(**out.model_dump(), rank_score=score))

    results.sort(key=lambda r: r.rank_score, reverse=True)
    return results[:limit]
