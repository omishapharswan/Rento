from dataclasses import dataclass
from datetime import date, timedelta
from functools import lru_cache
from pathlib import Path

MODEL_PATH = Path(__file__).resolve().parents[3] / "ml" / "models" / "demand.joblib"

CATEGORIES = ["bicycle", "scooter", "bike", "car", "suv"]
# Feature order must match ml/training/train_demand.py
FEATURES = ["month", "day_of_week", "is_weekend", "is_holiday"] + [f"cat_{c}" for c in CATEGORIES]
HOLIDAYS = {(1, 1), (1, 26), (8, 15), (10, 2), (12, 24), (12, 25), (12, 31)}

# Used only by the rules fallback and for the low/normal/high label
BASE_DEMAND = {"bicycle": 2.0, "scooter": 8.0, "bike": 5.0, "car": 3.0, "suv": 1.5}
SEASON = {1: 1.5, 2: 1.4, 3: 1.1, 4: 0.9, 5: 0.8, 6: 0.5, 7: 0.45, 8: 0.5, 9: 0.6, 10: 0.9, 11: 1.3, 12: 1.7}
DAY_FACTOR = {0: 0.9, 1: 0.85, 2: 0.9, 3: 0.95, 4: 1.15, 5: 1.4, 6: 1.3}
HOLIDAY_FACTOR = 1.5

HIGH_RATIO = 1.25
LOW_RATIO = 0.75
MAX_DAYS = 60


@dataclass(frozen=True)
class DemandPoint:
    day: date
    category: str
    expected_bookings: float
    level: str
    method: str


@lru_cache(maxsize=1)
def _load_model():
    if not MODEL_PATH.exists():
        return None
    try:
        import joblib

        bundle = joblib.load(MODEL_PATH)
        if bundle.get("features") != FEATURES:
            return None
        return bundle["model"]
    except Exception:
        return None


def _features(day: date, category: str) -> list[float]:
    values = {
        "month": day.month,
        "day_of_week": day.weekday(),
        "is_weekend": int(day.weekday() >= 5),
        "is_holiday": int((day.month, day.day) in HOLIDAYS),
    }
    for c in CATEGORIES:
        values[f"cat_{c}"] = int(c == category)
    return [float(values[name]) for name in FEATURES]


def _rules(day: date, category: str) -> float:
    factor = SEASON[day.month] * DAY_FACTOR[day.weekday()]
    if (day.month, day.day) in HOLIDAYS:
        factor *= HOLIDAY_FACTOR
    return BASE_DEMAND[category] * factor


def _level(expected: float, category: str) -> str:
    ratio = expected / BASE_DEMAND[category]
    if ratio >= HIGH_RATIO:
        return "high"
    if ratio <= LOW_RATIO:
        return "low"
    return "normal"


def forecast(category: str, start: date, days: int) -> list[DemandPoint]:
    """Expected daily bookings for one vehicle category. Uses the trained Gradient Boosting model when
    present, else seasonal rules. Values are a relative demand index from synthetic data, not real counts."""
    if category not in CATEGORIES:
        raise ValueError(f"Unknown category: {category}")
    days = max(1, min(days, MAX_DAYS))
    dates = [start + timedelta(days=i) for i in range(days)]

    values = None
    method = "rules"
    model = _load_model()
    if model is not None:
        try:
            predicted = model.predict([_features(d, category) for d in dates])
            values = [max(0.0, float(v)) for v in predicted]
            method = "gradient_boosting"
        except Exception:
            values = None
    if values is None:
        values = [_rules(d, category) for d in dates]
        method = "rules"

    return [DemandPoint(d, category, round(v, 2), _level(v, category), method) for d, v in zip(dates, values)]
