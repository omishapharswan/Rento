import math
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

MODEL_PATH = Path(__file__).resolve().parents[3] / "ml" / "models" / "anomaly.joblib"


@dataclass(frozen=True)
class RiskResult:
    is_suspicious: bool
    risk_score: float
    method: str


@lru_cache(maxsize=1)
def _load_model():
    if not MODEL_PATH.exists():
        return None
    try:
        import joblib

        return joblib.load(MODEL_PATH)
    except Exception:
        return None


def _rule_based(
    lead_time_hours: float,
    duration_hours: float,
    amount: float,
    hour_of_day: int,
    user_bookings_24h: int,
) -> RiskResult:
    triggers = 0
    if user_bookings_24h >= 5:
        triggers += 1
    if duration_hours > 336:
        triggers += 1
    if amount > 40000:
        triggers += 1
    if hour_of_day < 5 and lead_time_hours < 2:
        triggers += 1
    return RiskResult(triggers > 0, round(min(1.0, 0.4 * triggers), 3), "rules")


def score_booking(
    lead_time_hours: float,
    duration_hours: float,
    amount: float,
    hour_of_day: int,
    user_bookings_24h: int,
) -> RiskResult:
    """Scores one booking. Uses the trained Isolation Forest when present, else simple rules.
    Feature order must match ml/training/train_anomaly.py."""
    model = _load_model()
    if model is not None:
        try:
            decision = float(
                model.decision_function(
                    [[lead_time_hours, duration_hours, amount, hour_of_day, user_bookings_24h]]
                )[0]
            )
            return RiskResult(decision < 0, round(1.0 / (1.0 + math.exp(10.0 * decision)), 3), "isolation_forest")
        except Exception:
            pass
    return _rule_based(lead_time_hours, duration_hours, amount, hour_of_day, user_bookings_24h)
