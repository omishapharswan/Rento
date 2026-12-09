import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.ml.sentiment import analyze_sentiment
from app.models.booking import Booking
from app.models.review import Review
from app.models.shop import Shop
from app.models.user import User
from app.schemas.review import ReviewCreate, ReviewOut

router = APIRouter(prefix="/reviews", tags=["reviews"])


def _out(review: Review, user_name: str) -> ReviewOut:
    return ReviewOut(
        id=review.id,
        shop_id=review.shop_id,
        user_name=user_name,
        rating=review.rating,
        comment=review.comment,
        sentiment_label=review.sentiment_label,
        sentiment_score=float(review.sentiment_score) if review.sentiment_score is not None else None,
        created_at=review.created_at,
    )


@router.post("", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(data: ReviewCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    booking = db.get(Booking, data.booking_id)
    if booking is None or booking.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    end = booking.end_time if booking.end_time.tzinfo else booking.end_time.replace(tzinfo=timezone.utc)
    ended = booking.status == "confirmed" and end <= datetime.now(timezone.utc)
    if booking.status != "completed" and not ended:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You can review only after the rental is completed")

    comment = data.comment.strip() if data.comment else None
    label, score = analyze_sentiment(comment or "")
    review = Review(
        booking_id=booking.id,
        user_id=user.id,
        shop_id=booking.shop_id,
        rating=data.rating,
        comment=comment,
        sentiment_label=label,
        sentiment_score=score,
    )
    db.add(review)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This booking is already reviewed")

    avg, count = db.execute(
        select(func.avg(Review.rating), func.count(Review.id)).where(Review.shop_id == booking.shop_id)
    ).one()
    shop = db.get(Shop, booking.shop_id)
    shop.avg_rating = round(float(avg), 2)
    shop.review_count = int(count)
    db.commit()
    db.refresh(review)
    return _out(review, user.full_name)


@router.get("/shop/{shop_id}", response_model=list[ReviewOut])
def shop_reviews(shop_id: uuid.UUID, db: Session = Depends(get_db)):
    stmt = (
        select(Review, User.full_name)
        .join(User, User.id == Review.user_id)
        .where(Review.shop_id == shop_id)
        .order_by(Review.created_at.desc())
    )
    return [_out(r, name) for r, name in db.execute(stmt).all()]
