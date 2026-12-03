"""Generates SYNTHETIC daily booking-demand data per vehicle category for training the demand forecaster.
Demand is simulated from seasonality, weekday and holiday multipliers plus Poisson noise.
It is not real booking data. State this in the report."""
import csv
from datetime import date, timedelta
from pathlib import Path

import numpy as np

SEED = 42
START = date(2023, 1, 1)
END = date(2025, 12, 31)
OUT = Path(__file__).resolve().parents[1] / "data" / "synthetic" / "demand.csv"

BASE_DEMAND = {"bicycle": 2.0, "scooter": 8.0, "bike": 5.0, "car": 3.0, "suv": 1.5}
SEASON = {1: 1.5, 2: 1.4, 3: 1.1, 4: 0.9, 5: 0.8, 6: 0.5, 7: 0.45, 8: 0.5, 9: 0.6, 10: 0.9, 11: 1.3, 12: 1.7}
DAY_FACTOR = {0: 0.9, 1: 0.85, 2: 0.9, 3: 0.95, 4: 1.15, 5: 1.4, 6: 1.3}
HOLIDAYS = {(1, 1), (1, 26), (8, 15), (10, 2), (12, 24), (12, 25), (12, 31)}
HOLIDAY_FACTOR = 1.5


def expected_demand(day: date, category: str) -> float:
    factor = SEASON[day.month] * DAY_FACTOR[day.weekday()]
    if (day.month, day.day) in HOLIDAYS:
        factor *= HOLIDAY_FACTOR
    return BASE_DEMAND[category] * factor


def main():
    rng = np.random.default_rng(SEED)
    rows = []
    day = START
    while day <= END:
        for category in BASE_DEMAND:
            rows.append(
                {
                    "date": day.isoformat(),
                    "category": category,
                    "bookings": int(rng.poisson(expected_demand(day, category))),
                }
            )
        day += timedelta(days=1)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with OUT.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["date", "category", "bookings"])
        writer.writeheader()
        writer.writerows(rows)
    print(f"Wrote {len(rows)} synthetic daily demand rows to {OUT}")


if __name__ == "__main__":
    main()
