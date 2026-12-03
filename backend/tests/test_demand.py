from datetime import date, timedelta

import pytest

from app.ml.demand import BASE_DEMAND, CATEGORIES, MAX_DAYS, MODEL_PATH, _level, _rules, forecast


def next_weekday(start: date, weekday: int) -> date:
    return start + timedelta(days=(weekday - start.weekday()) % 7)


def test_rules_weekend_beats_weekday():
    saturday = next_weekday(date(2027, 3, 1), 5)
    tuesday = next_weekday(date(2027, 3, 1), 1)
    assert _rules(saturday, "scooter") > _rules(tuesday, "scooter")


def test_rules_peak_season_beats_monsoon():
    december = next_weekday(date(2027, 12, 13), 2)
    july = next_weekday(date(2027, 7, 12), 2)
    assert _rules(december, "scooter") > _rules(july, "scooter")


def test_rules_holiday_beats_same_weekday_non_holiday():
    new_year = date(2027, 1, 1)
    assert _rules(new_year, "car") > _rules(new_year + timedelta(days=7), "car")


def test_rules_scooters_outrank_bicycles():
    day = date(2027, 3, 3)
    assert _rules(day, "scooter") > _rules(day, "bicycle")


def test_level_labels():
    assert _level(BASE_DEMAND["bike"] * 2.0, "bike") == "high"
    assert _level(BASE_DEMAND["bike"] * 0.5, "bike") == "low"
    assert _level(BASE_DEMAND["bike"], "bike") == "normal"


def test_forecast_returns_one_point_per_day_in_order():
    start = date(2027, 5, 1)
    points = forecast("scooter", start, 10)
    assert len(points) == 10
    assert [p.day for p in points] == [start + timedelta(days=i) for i in range(10)]


def test_forecast_values_are_valid():
    for category in CATEGORIES:
        for p in forecast(category, date(2027, 2, 1), 14):
            assert p.expected_bookings >= 0.0
            assert p.level in ("low", "normal", "high")
            assert p.method in ("gradient_boosting", "rules")
            assert p.category == category


def test_forecast_clamps_days():
    assert len(forecast("car", date(2027, 1, 1), 0)) == 1
    assert len(forecast("car", date(2027, 1, 1), 500)) == MAX_DAYS


def test_unknown_category_raises():
    with pytest.raises(ValueError):
        forecast("helicopter", date(2027, 1, 1), 7)


@pytest.mark.skipif(not MODEL_PATH.exists(), reason="demand model not trained")
def test_trained_model_is_used_and_learns_seasonality():
    december = next_weekday(date(2027, 12, 13), 2)
    july = next_weekday(date(2027, 7, 12), 2)
    peak = forecast("scooter", december, 1)[0]
    low = forecast("scooter", july, 1)[0]
    assert peak.method == "gradient_boosting"
    assert peak.expected_bookings > low.expected_bookings
