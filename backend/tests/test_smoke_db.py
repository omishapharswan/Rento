from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import text

from app.core.database import SessionLocal

if SessionLocal is None:
    pytest.skip("DATABASE_URL is not set", allow_module_level=True)

from fastapi.testclient import TestClient

from app.main import app
from cleanup_smoke_data import cleanup
from smoke_helpers import expect, expect_refused, register_and_login


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        try:
            yield test_client
        finally:
            cleanup()


def end_rental(booking_id):
    with SessionLocal() as db:
        db.execute(text(
            "update bookings set start_time = now() - interval '3 days', "
            "end_time = now() - interval '2 days' where id = :id"), {"id": booking_id})
        db.commit()


def approve_shop(shop_id):
    with SessionLocal() as db:
        db.execute(text("update shops set status = 'approved' where id = :id"), {"id": shop_id})
        db.commit()


def test_booking_flow(client):
    owner = register_and_login(client, "owner")
    renter = register_and_login(client, "user")

    shop = expect(client.post("/shops", headers=owner, json={
        "name": "Smoke Shop", "address": "1 Test Road", "city": "Goa",
        "latitude": 15.5, "longitude": 73.8}), 200, 201).json()
    vehicle = expect(client.post(f"/shops/{shop['id']}/vehicles", headers=owner, json={
        "name": "Smoke Scooter", "category": "scooter",
        "pricePerDay": 400, "condition": "good"}), 200, 201).json()

    assert client.get(f"/vehicles/{vehicle['id']}").status_code == 404  # hidden until approved
    approve_shop(shop["id"])
    assert client.get(f"/vehicles/{vehicle['id']}").status_code == 200

    start = datetime.now(timezone.utc) + timedelta(days=7)
    booking_body = {
        "vehicleId": vehicle["id"],
        "startTime": start.isoformat(),
        "endTime": (start + timedelta(days=1)).isoformat(),
    }

    expect_refused(client.post("/bookings", headers=renter, json=booking_body))

    expect(client.post("/kyc/start", headers=renter), 200, 201)
    expect(client.post("/kyc/confirm", headers=renter, json={"code": "123456"}), 200, 201)

    booking = expect(client.post("/bookings", headers=renter, json=booking_body), 200, 201).json()
    expect(client.post("/bookings", headers=renter, json=booking_body), 409)

    accepted = expect(client.post(f"/bookings/{booking['id']}/decision", headers=owner,
                                  json={"action": "accept"}), 200).json()
    assert accepted["status"] == "confirmed"
    assert accepted["renterName"] == "Smoke user"

    review_body = {"bookingId": booking["id"], "rating": 5, "comment": "Great ride"}
    expect_refused(client.post("/reviews", headers=renter, json=review_body))

    end_rental(booking["id"])
    expect(client.post("/reviews", headers=renter, json=review_body), 200, 201)

    completed = expect(client.post(f"/bookings/{booking['id']}/decision", headers=owner,
                                   json={"action": "complete"}), 200).json()
    assert completed["status"] == "completed" and completed["isReviewed"]


def test_new_signup_must_choose_role(client):
    email = "smoke.norole.%s@rento-demo.com" % datetime.now().strftime("%H%M%S%f")
    expect(client.post("/auth/register", json={"full_name": "No Role", "email": email, "password": "SmokeTest123"}), 201)
    token = client.post("/auth/login", data={"username": email, "password": "SmokeTest123"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    assert client.get("/auth/me", headers=headers).json()["role_chosen"] is False
    chosen = expect(client.post("/auth/role", headers=headers, json={"role": "owner"}), 200).json()
    assert chosen["role"] == "owner" and chosen["role_chosen"] is True
    expect(client.post("/auth/role", headers=headers, json={"role": "user"}), 409)
