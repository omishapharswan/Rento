from datetime import datetime, timedelta, timezone
from decimal import Decimal

import pytest

from app.services.pricing import calculate_total

START = datetime(2027, 1, 1, 9, 0, tzinfo=timezone.utc)


def test_hourly_rate_under_a_day():
    assert calculate_total(START, START + timedelta(hours=5), 800, 100) == Decimal("500.00")


def test_hourly_total_capped_at_day_price():
    assert calculate_total(START, START + timedelta(hours=20), 800, 100) == Decimal("800.00")


def test_multi_day_rounds_up():
    assert calculate_total(START, START + timedelta(hours=25), 800, 100) == Decimal("1600.00")


def test_no_hourly_price_charges_one_day_minimum():
    assert calculate_total(START, START + timedelta(hours=3), 800, None) == Decimal("800.00")


def test_invalid_range_raises():
    with pytest.raises(ValueError):
        calculate_total(START, START, 800, 100)
