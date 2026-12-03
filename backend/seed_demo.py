from geoalchemy2 import WKTElement
from sqlalchemy import select

from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.shop import Shop, Vehicle
from app.models.user import User

OWNER_EMAIL = "demo.owner@rento-demo.com"

SHOPS = [
    ("Coastal Wheels", "12 Beach Road, Calangute", 15.5439, 73.7553, True, 4.70, 212, [
        ("Honda Activa 6G", "scooter", 400, "excellent"),
        ("Royal Enfield Classic 350", "bike", 900, "good"),
        ("Maruti Swift", "car", 1800, "good"),
    ]),
    ("Roadster Rentals", "45 Market Street, Panaji", 15.4909, 73.8278, True, 4.30, 98, [
        ("TVS Jupiter", "scooter", 350, "good"),
        ("Mahindra Thar", "suv", 3200, "excellent"),
    ]),
    ("PedalPoint Cycles", "7 Lake View Lane, Margao", 15.2993, 73.9580, False, 4.10, 41, [
        ("Hero Sprint Mountain Bike", "bicycle", 150, "fair"),
        ("Bajaj Pulsar 150", "bike", 700, "needs_service"),
    ]),
]


def main():
    if SessionLocal is None:
        raise SystemExit("DATABASE_URL is not set in backend/.env")
    db = SessionLocal()
    try:
        owner = db.scalar(select(User).where(User.email == OWNER_EMAIL))
        if owner is None:
            owner = User(full_name="Demo Owner", email=OWNER_EMAIL, password_hash=hash_password("DemoOwner123"), role="owner")
            db.add(owner)
            db.flush()
        if db.scalar(select(Shop).where(Shop.owner_id == owner.id)):
            print("Demo data already present")
            return
        for name, address, lat, lng, verified, rating, reviews, vehicles in SHOPS:
            shop = Shop(
                owner_id=owner.id,
                name=name,
                address=address,
                city="Goa",
                location=WKTElement(f"POINT({lng} {lat})", srid=4326),
                is_verified=verified,
                avg_rating=rating,
                review_count=reviews,
            )
            shop.vehicles = [
                Vehicle(name=n, category=c, price_per_day=p, condition=cond, is_available=True)
                for n, c, p, cond in vehicles
            ]
            db.add(shop)
        db.commit()
        print("Seeded 3 shops. Owner login:", OWNER_EMAIL, "/ DemoOwner123")
    finally:
        db.close()


if __name__ == "__main__":
    main()

