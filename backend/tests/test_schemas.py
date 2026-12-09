import uuid
from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.booking import BookingCreate
from app.schemas.kyc import KycConfirm
from app.schemas.ml import ShopRankOut, SuspiciousBookingOut
from app.schemas.review import ReviewCreate
from app.schemas.shop import ShopCreate, ShopOut, VehicleCreate
from app.schemas.user import UserOut, UserRegister

START = datetime(2027, 1, 1, 9, 0, tzinfo=timezone.utc)


def make_shop() -> ShopOut:
    return ShopOut(
        id=uuid.uuid4(),
        name="Coastal Wheels",
        address="12 Beach Road",
        city="Goa",
        rating=4.5,
        review_count=10,
        is_verified=True,
    )


def test_booking_end_must_be_after_start():
    with pytest.raises(ValidationError):
        BookingCreate(vehicle_id=uuid.uuid4(), start_time=START, end_time=START)


def test_booking_accepts_camel_case_payload():
    booking = BookingCreate.model_validate(
        {
            "vehicleId": str(uuid.uuid4()),
            "startTime": START.isoformat(),
            "endTime": (START + timedelta(hours=5)).isoformat(),
        }
    )
    assert booking.end_time > booking.start_time


@pytest.mark.parametrize("rating", [0, 6, -1])
def test_review_rating_out_of_range_rejected(rating):
    with pytest.raises(ValidationError):
        ReviewCreate(booking_id=uuid.uuid4(), rating=rating)


@pytest.mark.parametrize("rating", [1, 3, 5])
def test_review_rating_in_range_accepted(rating):
    assert ReviewCreate(booking_id=uuid.uuid4(), rating=rating).rating == rating


def test_register_rejects_short_password():
    with pytest.raises(ValidationError):
        UserRegister(full_name="Test Rider", email="rider@rento-demo.com", password="short")


def test_register_rejects_password_over_bcrypt_limit():
    with pytest.raises(ValidationError):
        UserRegister(full_name="Test Rider", email="rider@rento-demo.com", password="a" * 73)


def test_register_cannot_self_assign_admin_role():
    with pytest.raises(ValidationError):
        UserRegister(full_name="Test Rider", email="rider@rento-demo.com", password="longenough1", role="admin")


@pytest.mark.parametrize("latitude,longitude", [(91, 73.7), (-91, 73.7), (15.5, 181), (15.5, -181)])
def test_shop_coordinates_out_of_range_rejected(latitude, longitude):
    with pytest.raises(ValidationError):
        ShopCreate(name="Shop", address="Some address", city="Goa", latitude=latitude, longitude=longitude)


def test_vehicle_rejects_unknown_category():
    with pytest.raises(ValidationError):
        VehicleCreate(name="Hoverboard", category="helicopter", price_per_day=500)


def test_vehicle_rejects_negative_price():
    with pytest.raises(ValidationError):
        VehicleCreate(name="Activa", category="scooter", price_per_day=-1)


def test_kyc_code_too_short_rejected():
    with pytest.raises(ValidationError):
        KycConfirm(code="123")


def test_shop_out_serialises_to_camel_case():
    data = make_shop().model_dump(by_alias=True)
    assert {"distanceKm", "reviewCount", "isVerified"} <= set(data)


def test_rank_out_builds_from_shop_dump_like_the_ranking_api():
    ranked = ShopRankOut(**make_shop().model_dump(), rank_score=71.5)
    assert ranked.model_dump(by_alias=True)["rankScore"] == 71.5


def test_suspicious_booking_uses_stable_camel_alias():
    row = SuspiciousBookingOut(
        booking_id=uuid.uuid4(),
        user_id=uuid.uuid4(),
        vehicle_name="Activa",
        total_amount=400.0,
        created_at=START,
        user_bookings_24h=3,
        risk_score=0.2,
        is_suspicious=False,
        method="rules",
    )
    data = row.model_dump(by_alias=True)
    assert data["userBookings24h"] == 3
    assert {"bookingId", "riskScore", "isSuspicious"} <= set(data)


@pytest.mark.parametrize("email_name", ["DEMO_RENTER", "DEMO_SHOP"])
def test_seed_emails_pass_validation(email_name):
    import seed_demo

    email = getattr(seed_demo, email_name)
    user = UserOut(
        id=uuid.uuid4(),
        full_name="Demo Account",
        email=email,
        phone=None,
        role="owner",
        role_chosen=True,
        is_active=True,
        created_at=START,
    )
    assert user.email == email
    assert UserRegister(full_name="Demo", email=email, password=seed_demo.DEMO_PASSWORD).email == email
