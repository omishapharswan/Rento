"""Seed demo accounts and realistic marketplace data.

Run from the backend folder:  python seed_demo.py

Safe to re-run: accounts, shops and vehicles are upserted, and bookings, payments and
reviews that belong to the @rento.demo dataset are regenerated. Data created by other
accounts is left untouched (except bookings made on seeded vehicles).
"""

import random
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from geoalchemy2 import WKTElement
from sqlalchemy import delete, func, or_, select

from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import hash_password, verify_password
from app.ml.sentiment import analyze_sentiment
from app.models.booking import Booking
from app.models.kyc import KycVerification
from app.models.payment import Payment
from app.models.review import Review
from app.models.shop import Shop, Vehicle
from app.models.user import User
from app.services.pricing import calculate_total

ADMIN_EMAIL = settings.admin_email.strip().lower()
ADMIN_PASSWORD = settings.admin_password
DEMO_PASSWORD = "Demo@12345"
DEMO_RENTER = "demo.renter@rento.demo"
DEMO_SHOP = "demo.shop@rento.demo"
DOMAIN = "@rento.demo"

NOW = datetime.now(timezone.utc)
rng = random.Random(42)

# (owner email, owner name, shop name, address, city, lat, lng, status, days ago created, vehicles)
# vehicle: (name, brand, category, price/day, price/hour or None, condition)
SHOPS = [
    (DEMO_SHOP, "Arjun Malhotra", "Demo Wheels Delhi", "14 Hauz Khas Village", "Delhi", 28.5535, 77.1940, "approved", 88, [
        ("Honda Activa 6G", "Honda", "scooter", 450, 70, "excellent"),
        ("TVS Ntorq 125", "TVS", "scooter", 500, 80, "good"),
        ("Royal Enfield Classic 350", "Royal Enfield", "bike", 1200, 150, "excellent"),
        ("Bajaj Pulsar NS200", "Bajaj", "bike", 900, 120, "good"),
        ("Maruti Swift", "Maruti Suzuki", "car", 2200, None, "good"),
        ("Hyundai Creta", "Hyundai", "suv", 3800, None, "excellent"),
        ("Hero Lectro e-Cycle", "Hero", "bicycle", 300, 50, "good"),
    ]),
    ("mumbai.rides@rento.demo", "Sana Qureshi", "Marine Drive Motors", "22 Marine Drive, Churchgate", "Mumbai", 18.9432, 72.8235, "approved", 85, [
        ("Suzuki Access 125", "Suzuki", "scooter", 500, 80, "excellent"),
        ("Yamaha FZ-S", "Yamaha", "bike", 950, 130, "good"),
        ("Hyundai i20", "Hyundai", "car", 2400, None, "excellent"),
        ("Mahindra XUV700", "Mahindra", "suv", 4500, None, "excellent"),
        ("Ola S1 Pro", "Ola", "scooter", 600, 90, "good"),
    ]),
    ("blr.pedal@rento.demo", "Karthik Rao", "Indiranagar Bike Hub", "100 Feet Road, Indiranagar", "Bengaluru", 12.9719, 77.6412, "approved", 80, [
        ("Ather 450X", "Ather", "scooter", 650, 100, "excellent"),
        ("KTM Duke 250", "KTM", "bike", 1400, 180, "good"),
        ("Btwin Riverside 120", "Decathlon", "bicycle", 250, 40, "excellent"),
        ("Tata Nexon EV", "Tata", "suv", 3500, None, "excellent"),
        ("Honda Dio", "Honda", "scooter", 400, 60, "fair"),
    ]),
    ("pinkcity@rento.demo", "Meera Shekhawat", "Pink City Rentals", "MI Road, near Panch Batti", "Jaipur", 26.9157, 75.8069, "approved", 78, [
        ("Royal Enfield Hunter 350", "Royal Enfield", "bike", 1100, 140, "excellent"),
        ("Honda Activa 125", "Honda", "scooter", 400, 60, "good"),
        ("Maruti Dzire", "Maruti Suzuki", "car", 2000, None, "good"),
        ("Mahindra Thar", "Mahindra", "suv", 4200, None, "excellent"),
    ]),
    ("himalaya@rento.demo", "Tenzin Negi", "Himalayan Trails Manali", "Old Manali Road", "Manali", 32.2485, 77.1806, "approved", 75, [
        ("Royal Enfield Himalayan 450", "Royal Enfield", "bike", 1800, None, "excellent"),
        ("Royal Enfield Bullet 350", "Royal Enfield", "bike", 1300, None, "good"),
        ("Mahindra Scorpio N", "Mahindra", "suv", 4800, None, "good"),
        ("TVS Jupiter", "TVS", "scooter", 550, 80, "good"),
        ("Firefox Mountain Bike", "Firefox", "bicycle", 350, 60, "fair"),
    ]),
    ("ganga@rento.demo", "Rahul Bisht", "Ganga Riders Rishikesh", "Tapovan, Laxman Jhula Road", "Rishikesh", 30.1290, 78.3260, "suspended", 70, [
        ("Honda Shine 125", "Honda", "bike", 700, 100, "fair"),
        ("Suzuki Burgman Street", "Suzuki", "scooter", 550, 80, "good"),
        ("Hero Xpulse 200", "Hero", "bike", 1100, 150, "needs_service"),
    ]),
    ("punewheels@rento.demo", "Aditi Kulkarni", "Koregaon Park Wheels", "Lane 5, Koregaon Park", "Pune", 18.5362, 73.8940, "pending", 2, [
        ("Honda Activa 6G", "Honda", "scooter", 420, 65, "excellent"),
        ("Bajaj Dominar 400", "Bajaj", "bike", 1500, 190, "excellent"),
        ("Kia Seltos", "Kia", "suv", 4000, None, "excellent"),
        ("Hero Sprint Pro", "Hero", "bicycle", 200, 35, "good"),
    ]),
]

RENTER_NAMES = [
    "Priya Sharma", "Rohit Verma", "Ananya Iyer", "Vikram Singh", "Neha Gupta", "Aditya Rao", "Ishita Bose",
    "Kabir Khan", "Pooja Reddy", "Siddharth Jain", "Riya Kapoor", "Arnav Mishra", "Tanvi Desai", "Manish Yadav",
    "Sneha Pillai", "Harsh Agarwal", "Nikita Chawla", "Varun Nair", "Simran Kaur", "Yash Thakur", "Divya Menon",
    "Aman Joshi", "Kritika Saxena", "Rahul Ghosh", "Meghna Das", "Dev Patel",
]

REVIEW_TEXT = {
    5: ["Super smooth ride and the shop was very helpful.", "Vehicle was spotless and pickup took two minutes.",
        "Great condition, fair price. Will rent again!", "Owner was friendly and the bike ran perfectly."],
    4: ["Good experience overall, minor delay at pickup.", "Clean vehicle and honest pricing.",
        "Nice ride, helmet could have been better.", "Smooth booking and easy return."],
    3: ["Okay ride, brakes felt a little soft.", "Average condition but the price was fair.",
        "Pickup was slow but the vehicle was fine."],
    2: ["Vehicle was not very clean and fuel was low.", "Had to wait 40 minutes at pickup."],
    1: ["Breakdown halfway, the shop was slow to respond."],
}


def upsert_user(db, email, name, password, role, created_at=None, phone=None) -> User:
    user = db.scalar(select(User).where(User.email == email))
    if user is None:
        user = User(email=email, full_name=name, password_hash=hash_password(password), role=role,
                    role_chosen=True, phone=phone)
        if created_at:
            user.created_at = created_at
        db.add(user)
        db.flush()
        return user
    if not verify_password(password, user.password_hash):
        user.password_hash = hash_password(password)
    user.role, user.role_chosen, user.is_active = role, True, True
    if created_at:
        user.created_at = created_at
    return user


def ensure_kyc(db, user: User, when: datetime):
    row = db.scalar(select(KycVerification).where(KycVerification.user_id == user.id))
    if row is None:
        db.add(KycVerification(user_id=user.id, status="verified", provider="mock",
                               provider_ref="MOCK-seed", verified_at=when))
    else:
        row.status, row.verified_at = "verified", row.verified_at or when


def seed_admin(db):
    if not ADMIN_EMAIL or not ADMIN_PASSWORD:
        print("ADMIN_EMAIL / ADMIN_PASSWORD not set in backend/.env - admin check skipped")
        return
    admin = db.scalar(select(User).where(User.email == ADMIN_EMAIL))
    if admin is None:
        admin = upsert_user(db, ADMIN_EMAIL, "Rento Admin", ADMIN_PASSWORD, "admin")
        print("Admin account created")
    else:
        repaired = []
        if admin.role != "admin":
            admin.role = "admin"
            repaired.append("role")
        if not admin.is_active:
            admin.is_active = True
            repaired.append("active")
        if not verify_password(ADMIN_PASSWORD, admin.password_hash):
            admin.password_hash = hash_password(ADMIN_PASSWORD)
            repaired.append("password")
        admin.role_chosen = True
        print("Admin account verified" + (f" (repaired: {', '.join(repaired)})" if repaired else ""))


def seed_shops(db) -> list[tuple[Shop, list[Vehicle]]]:
    result = []
    for email, owner_name, name, address, city, lat, lng, status, days_ago, vehicles in SHOPS:
        created = NOW - timedelta(days=days_ago, hours=rng.randint(1, 10))
        owner = upsert_user(db, email, owner_name, DEMO_PASSWORD, "owner", created - timedelta(hours=2),
                            phone=f"98{rng.randint(10000000, 99999999)}")
        shop = db.scalar(select(Shop).where(Shop.owner_id == owner.id, Shop.name == name))
        if shop is None:
            shop = Shop(owner_id=owner.id, name=name)
            db.add(shop)
        shop.owner_name, shop.address, shop.city = owner_name, address, city
        shop.location = WKTElement(f"POINT({lng} {lat})", srid=4326)
        shop.phone = owner.phone
        shop.status, shop.is_verified = status, status == "approved"
        shop.kyc_id_last4 = "9012"
        shop.licence_number = f"DL-RENT-{rng.randint(1000, 9999)}"
        shop.gst_number = f"07ABCDE{rng.randint(1000, 9999)}F1Z5"
        shop.description = f"Trusted rentals in {city}. Helmets, sanitised vehicles and 24x7 support."
        shop.created_at = created
        db.flush()

        rows = []
        for vname, brand, category, day, hour, condition in vehicles:
            v = db.scalar(select(Vehicle).where(Vehicle.shop_id == shop.id, Vehicle.name == vname))
            if v is None:
                v = Vehicle(shop_id=shop.id, name=vname)
                db.add(v)
            v.brand, v.category, v.condition = brand, category, condition
            v.price_per_day, v.price_per_hour = Decimal(day), Decimal(hour) if hour else None
            v.location = address
            v.is_available = condition != "needs_service"
            v.created_at = created + timedelta(hours=1)
            rows.append(v)
        db.flush()
        result.append((shop, rows))
    return result


def seed_renters(db) -> list[User]:
    renters = []
    for i, name in enumerate(RENTER_NAMES):
        email = name.lower().replace(" ", ".") + DOMAIN
        created = NOW - timedelta(days=rng.uniform(1, 89) if i > 3 else rng.uniform(80, 89))
        user = upsert_user(db, email, name, DEMO_PASSWORD, "user", created)
        ensure_kyc(db, user, created + timedelta(hours=1))
        renters.append(user)
    # A few recent signups who have not picked a role yet (funnel drop-off)
    for i, name in enumerate(["Ishaan Malik", "Zoya Ansari", "Laksh Mehra"]):
        email = name.lower().replace(" ", ".") + DOMAIN
        user = upsert_user(db, email, name, DEMO_PASSWORD, "user", NOW - timedelta(days=rng.uniform(0.2, 20)))
        user.role_chosen = False
    demo = upsert_user(db, DEMO_RENTER, "Demo Renter", DEMO_PASSWORD, "user", NOW - timedelta(days=60))
    ensure_kyc(db, demo, NOW - timedelta(days=60))
    return renters + [demo]


def clear_seeded_activity(db):
    seeded_users = select(User.id).where(User.email.like(f"%{DOMAIN}"))
    seeded_shops = select(Shop.id).where(Shop.owner_id.in_(seeded_users))
    seeded_vehicles = select(Vehicle.id).where(Vehicle.shop_id.in_(seeded_shops))
    bookings = select(Booking.id).where(or_(Booking.user_id.in_(seeded_users), Booking.vehicle_id.in_(seeded_vehicles)))
    db.execute(delete(Review).where(Review.booking_id.in_(bookings)))
    db.execute(delete(Payment).where(Payment.booking_id.in_(bookings)))
    db.execute(delete(Booking).where(Booking.id.in_(bookings)))
    db.flush()


def pick_status(start: datetime, end: datetime) -> str:
    r = rng.random()
    if end < NOW:
        return "completed" if r < 0.70 else "cancelled" if r < 0.86 else "rejected"
    if start <= NOW:
        return "confirmed"
    return "pending" if r < 0.45 else "confirmed" if r < 0.85 else "cancelled"


def make_booking(db, renter: User, vehicle: Vehicle, shop: Shop, start: datetime, hours: int, status: str, created: datetime):
    end = start + timedelta(hours=hours)
    b = Booking(user_id=renter.id, vehicle_id=vehicle.id, shop_id=shop.id, start_time=start, end_time=end,
                total_amount=calculate_total(start, end, vehicle.price_per_day, vehicle.price_per_hour),
                status=status, created_at=created)
    b.updated_at = created if status == "pending" else min(created + timedelta(hours=rng.uniform(0.5, 20)), NOW)
    if status == "cancelled":
        b.cancellation_reason = rng.choice(["Change of plans", "Found a cheaper option", "Trip postponed", None])
    db.add(b)
    return b


def seed_bookings(db, shops, renters) -> list[Booking]:
    created = []
    popularity = {"scooter": 1.4, "bike": 1.2, "car": 0.8, "suv": 0.7, "bicycle": 0.6}
    for shop, vehicles in shops:
        if shop.status == "pending":
            continue
        shop_age = max((NOW - shop.created_at).days, 1)
        for v in vehicles:
            cursor = shop.created_at + timedelta(days=rng.uniform(1, 6))
            limit = NOW + timedelta(days=12)
            if shop.status == "suspended":
                limit = NOW - timedelta(days=10)
            while cursor < limit:
                progress = min(max((cursor - shop.created_at).days / shop_age, 0), 1)  # later = busier
                gap_days = rng.uniform(4, 16) / (popularity[v.category] * (0.7 + progress))
                start = cursor + timedelta(days=gap_days)
                start = start.replace(minute=0, second=0, microsecond=0, hour=rng.choice([7, 8, 9, 10, 11, 14, 16]))
                if start > limit:
                    break
                hours = rng.choice([4, 6, 8, 24, 24, 48, 72]) if v.category in ("car", "suv") else rng.choice([3, 4, 6, 8, 24, 24, 48])
                booked_at = start - timedelta(hours=rng.uniform(2, 96))
                booked_at = max(booked_at, shop.created_at + timedelta(hours=3))
                if booked_at > NOW:  # upcoming ride: booked some time in the last ~10 days
                    booked_at = max(NOW - timedelta(hours=rng.uniform(2, 240)), shop.created_at + timedelta(hours=3))
                eligible = [r for r in renters if r.created_at < booked_at]
                if not eligible:
                    cursor = start + timedelta(hours=hours)
                    continue
                status = pick_status(start, start + timedelta(hours=hours))
                created.append(make_booking(db, rng.choice(eligible), v, shop, start, hours, status, booked_at))
                cursor = start + timedelta(hours=hours + rng.randint(2, 30))
    db.flush()
    return created


def seed_demo_renter_story(db, shops, demo_renter: User):
    """Give the demo renter a booking in every state so each screen has something to show."""
    demo_shop, demo_vehicles = shops[0]
    mumbai_shop, mumbai_vehicles = shops[1]
    taken = {}
    for b in db.scalars(select(Booking).where(Booking.status.in_(("pending", "confirmed")), Booking.end_time > NOW)):
        taken.setdefault(b.vehicle_id, []).append((b.start_time, b.end_time))

    def free(vehicle: Vehicle, start: datetime, hours: int) -> bool:
        end = start + timedelta(hours=hours)
        return all(end <= s or start >= e for s, e in taken.get(vehicle.id, []))

    plan = [
        (mumbai_vehicles[0], mumbai_shop, -20, 24, "completed"),
        (demo_vehicles[2], demo_shop, -9, 48, "completed"),
        (demo_vehicles[0], demo_shop, 3, 24, "confirmed"),
        (mumbai_vehicles[2], mumbai_shop, 6, 48, "pending"),
        (demo_vehicles[4], demo_shop, -30, 24, "cancelled"),
    ]
    for vehicle, shop, day_offset, hours, status in plan:
        start = (NOW + timedelta(days=day_offset)).replace(hour=10, minute=0, second=0, microsecond=0)
        while status in ("pending", "confirmed") and not free(vehicle, start, hours):
            start += timedelta(days=1)
        make_booking(db, demo_renter, vehicle, shop, start, hours, status, min(start - timedelta(days=2), NOW - timedelta(hours=rng.uniform(3, 48))))
    db.flush()


def seed_payments_and_reviews(db, bookings: list[Booking]):
    for b in bookings:
        if b.status in ("completed", "confirmed") and rng.random() < 0.65:
            db.add(Payment(booking_id=b.id, razorpay_order_id=f"order_mock_seed{b.id.hex[:12]}",
                           razorpay_payment_id=f"pay_mock_seed{b.id.hex[:12]}", amount=b.total_amount,
                           currency="INR", status="paid", created_at=b.created_at + timedelta(hours=1)))
        if b.status == "completed" and b.user.email != DEMO_RENTER and rng.random() < 0.5:
            rating = rng.choices([5, 4, 3, 2, 1], weights=[45, 32, 14, 6, 3])[0]
            comment = rng.choice(REVIEW_TEXT[rating])
            label, score = analyze_sentiment(comment)
            db.add(Review(booking_id=b.id, user_id=b.user_id, shop_id=b.shop_id, vehicle_id=b.vehicle_id,
                          rating=rating, comment=comment, sentiment_label=label, sentiment_score=score,
                          created_at=min(b.end_time + timedelta(hours=rng.uniform(1, 30)), NOW)))
    db.flush()


def refresh_ratings(db):
    stats = dict(
        (shop_id, (avg, n))
        for shop_id, avg, n in db.execute(select(Review.shop_id, func.avg(Review.rating), func.count(Review.id)).group_by(Review.shop_id))
    )
    for shop in db.scalars(select(Shop)):
        avg, n = stats.get(shop.id, (0, 0))
        shop.avg_rating, shop.review_count = round(float(avg), 2), int(n)


def main():
    if SessionLocal is None:
        raise SystemExit("DATABASE_URL is not set in backend/.env")
    with SessionLocal() as db:
        seed_admin(db)
        shops = seed_shops(db)
        renters = seed_renters(db)
        clear_seeded_activity(db)
        bookings = seed_bookings(db, shops, renters[:-1])
        seed_demo_renter_story(db, shops, renters[-1])
        all_seeded = db.scalars(
            select(Booking).join(User, User.id == Booking.user_id).where(User.email.like(f"%{DOMAIN}"))
        ).all()
        seed_payments_and_reviews(db, all_seeded)
        refresh_ratings(db)
        db.commit()

        print(f"Shops: {db.scalar(select(func.count(Shop.id)))}, vehicles: {db.scalar(select(func.count(Vehicle.id)))}, "
              f"bookings: {db.scalar(select(func.count(Booking.id)))} ({len(bookings)} generated), "
              f"reviews: {db.scalar(select(func.count(Review.id)))}")
        for status, n in db.execute(select(Booking.status, func.count()).group_by(Booking.status)):
            print(f"  {status}: {n}")


if __name__ == "__main__":
    main()
