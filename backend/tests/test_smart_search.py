import pytest

from app.services import smart_search
from app.services.insights import rule_summary

CITIES = ["Delhi", "Mumbai", "Goa", "Bengaluru"]


@pytest.mark.parametrize(
    "query, expected",
    [
        ("scooter under 500 for 2 days in Delhi", {"category": "scooter", "max_price": 500, "city": "Delhi", "days": 2}),
        ("royal enfield in goa below rs 1.5k", {"category": "bike", "max_price": 1500, "city": "Goa"}),
        ("SUV for the weekend in Mumbai", {"category": "suv", "city": "Mumbai", "days": 2}),
        ("cycle for 3 hours", {"category": "bicycle", "hours": 3}),
        ("a car for a week", {"category": "car", "days": 7}),
    ],
)
def test_rule_parser(query, expected):
    parsed = smart_search.parse_rules(query, CITIES)
    for key, value in expected.items():
        assert parsed[key] == value, (key, parsed)


def test_parse_falls_back_to_rules_without_key(monkeypatch):
    monkeypatch.setattr(smart_search.llm, "chat_json", lambda *a, **k: None)
    filters, source = smart_search.parse("bike in Delhi", CITIES)
    assert source == "rules" and filters["category"] == "bike" and filters["city"] == "Delhi"


def test_llm_output_is_sanitised(monkeypatch):
    monkeypatch.setattr(
        smart_search.llm, "chat_json",
        lambda *a, **k: {"category": "spaceship", "max_price": "-5", "city": "delhi", "days": "2"},
    )
    filters, source = smart_search.parse("anything", CITIES)
    assert source == "llm"
    assert filters == {"category": None, "max_price": None, "city": "Delhi", "days": 2, "hours": None}


def test_rule_summary_mentions_trend_and_pending_shops():
    text = rule_summary({
        "period": "the last 30 days", "bookings": 120, "bookings_prev": 100, "success_rate_pct": 70.0,
        "success_rate_prev_pct": 65.0, "cancellation_rate_pct": 10.0, "revenue": 250000.0, "revenue_prev": 200000.0,
        "signups": 12, "shops_pending": 2, "top_shop": "Demo Wheels", "top_vehicle_type": "scooter",
    })
    assert "up 20%" in text and "pending approval" in text
    assert 2 <= text.count(". ") + 1 <= 5
