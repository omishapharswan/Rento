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


def test_booking_flow(client):
    owner = register_and_login(client, "owner")
    renter = register_and_login(client, "user")

    shop = expect(client.post("/shops", headers=owner, json={
        "name": "Smoke Shop", "address": "1 Test Road", "city": "Goa",
        "latitude": 15.5, "longitude": 73.8}), 200, 201).json()
    vehicle = expect(client.post(f"/shops/{shop['id']}/vehicles", headers=owner, json={
        "name": "Smoke Scooter", "category": "scooter",
        "pricePerDay": 400, "condition": "good"}), 200, 201).json()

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

    review_body = {"bookingId": booking["id"], "rating": 5, "comment": "Great ride"}
    expect_refused(client.post("/reviews", headers=renter, json=review_body))

    end_rental(booking["id"])
    expect(client.post("/reviews", headers=renter, json=review_body), 200, 201)
