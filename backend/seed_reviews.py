import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.ml.sentiment import analyze_sentiment
from app.models.booking import Booking
from app.models.review import Review
from app.models.shop import Shop
from app.models.user import User

OWNER_EMAIL = "demo.owner@rento-demo.com"

REVIEWERS = [
    ("Aarav Mehta", "aarav.mehta@rento-demo.com"),
    ("Sneha Kulkarni", "sneha.kulkarni@rento-demo.com"),
    ("Rohan D'Souza", "rohan.dsouza@rento-demo.com"),
    ("Kavya Nair", "kavya.nair@rento-demo.com"),
    ("Imran Shaikh", "imran.shaikh@rento-demo.com"),
    ("Diya Patel", "diya.patel@rento-demo.com"),
]

# shop -> (reviewer index, vehicle, rating, days ago, rental days, comment)
REVIEWS = {
    "Coastal Wheels": [
        (0, "Honda Activa 6G", 5, 40, 3, "Scooter was clean and ran smoothly. Pickup took five minutes and the owner was very helpful."),
        (1, "Royal Enfield Classic 350", 5, 33, 2, "Loved the Enfield, great condition and a full tank at pickup. Perfect for the coastal roads."),
        (2, "Maruti Swift", 4, 27, 4, "Good car for a family trip to South Goa. The AC worked well, only the return process was a little slow."),
        (3, "Honda Activa 6G", 5, 19, 2, "Easy booking, fair price and no hidden charges. Would rent again."),
        (4, "Royal Enfield Classic 350", 4, 12, 3, "Bike was good, the brakes felt a bit soft but the shop fixed it right away."),
        (5, "Maruti Swift", 5, 6, 2, "Smooth experience from booking to return. The car was spotless."),
    ],
    "Roadster Rentals": [
        (1, "Mahindra Thar", 5, 36, 3, "The Thar made our trip. Powerful, well maintained and the staff explained everything clearly."),
        (3, "TVS Jupiter", 4, 24, 2, "Reliable scooter for getting around Panaji. Slightly worn seat but it works fine."),
        (0, "Mahindra Thar", 4, 15, 2, "Great drive, but the pickup was delayed by about thirty minutes."),
        (5, "TVS Jupiter", 3, 8, 1, "Scooter was okay but the fuel was almost empty at pickup. Average experience."),
    ],
    "PedalPoint Cycles": [
        (2, "Hero Sprint Mountain Bike", 4, 30, 2, "Decent bicycle for a relaxed ride around Margao. The gears were a bit stiff."),
        (4, "Bajaj Pulsar 150", 2, 21, 2, "The bike had a weak clutch and needed servicing. The owner was polite but I expected better."),
        (1, "Hero Sprint Mountain Bike", 5, 11, 1, "Cheap and cheerful. Ideal for a short ride, would rent again."),
        (5, "Bajaj Pulsar 150", 3, 5, 2, "Ride was fine after they swapped the first bike. Service could be quicker."),
    ],
}


def main():
    if SessionLocal is None:
        raise SystemExit("DATABASE_URL is not set in backend/.env")
    db = SessionLocal()
    try:
        owner = db.scalar(select(User).where(User.email == OWNER_EMAIL))
        if owner is None:
            raise SystemExit("Run seed_demo.py first")
        shops = {s.name: s for s in db.scalars(select(Shop).where(Shop.owner_id == owner.id))}
        missing = [n for n in REVIEWS if n not in shops]
        if missing:
            raise SystemExit(f"Missing shops: {missing}")
        existing = db.scalar(select(func.count(Review.id)).where(Review.shop_id.in_([s.id for s in shops.values()])))
        if existing:
            print(f"Reviews already present ({existing}), nothing to do")
            return

        pw = hash_password(secrets.token_urlsafe(24))
        users = []
        for name, email in REVIEWERS:
            u = db.scalar(select(User).where(User.email == email))
            if u is None:
                u = User(full_name=name, email=email, password_hash=pw, role="user")
                db.add(u)
            users.append(u)
        db.flush()

        now = datetime.now(timezone.utc)
        for shop_name, rows in REVIEWS.items():
            shop = shops[shop_name]
            vehicles = {v.name: v for v in shop.vehicles}
            for ridx, vname, rating, days_ago, days, comment in rows:
                vehicle = vehicles[vname]
                start = (now - timedelta(days=days_ago)).replace(hour=10, minute=0, second=0, microsecond=0)
                end = start + timedelta(days=days)
                booking = Booking(
                    user_id=users[ridx].id,
                    vehicle_id=vehicle.id,
                    shop_id=shop.id,
                    start_time=start,
                    end_time=end,
                    total_amount=vehicle.price_per_day * days,
                    status="completed",
                    created_at=start - timedelta(days=2),
                )
                db.add(booking)
                db.flush()
                label, score = analyze_sentiment(comment)
                db.add(Review(
                    booking_id=booking.id,
                    user_id=users[ridx].id,
                    shop_id=shop.id,
                    vehicle_id=vehicle.id,
                    rating=rating,
                    comment=comment,
                    sentiment_label=label,
                    sentiment_score=score,
                    created_at=end + timedelta(hours=3),
                ))
            db.flush()
            avg, count = db.execute(
                select(func.avg(Review.rating), func.count(Review.id)).where(Review.shop_id == shop.id)
            ).one()
            shop.avg_rating = round(float(avg), 2)
            shop.review_count = int(count)
            print(f"{shop_name}: {count} reviews, avg {shop.avg_rating}")
        db.commit()
        print("Done")
    finally:
        db.close()


if __name__ == "__main__":
    main()