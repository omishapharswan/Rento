"""Trains the demand forecaster (Gradient Boosting Regressor) on SYNTHETIC data.
The backend loads ml/models/demand.joblib automatically when it exists.
FEATURES and HOLIDAYS must match backend/app/ml/demand.py (the backend falls back to rules if FEATURES differ)."""
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "synthetic" / "demand.csv"
MODEL = ROOT / "models" / "demand.joblib"

CATEGORIES = ["bicycle", "scooter", "bike", "car", "suv"]
FEATURES = ["month", "day_of_week", "is_weekend", "is_holiday"] + [f"cat_{c}" for c in CATEGORIES]
HOLIDAYS = {(1, 1), (1, 26), (8, 15), (10, 2), (12, 24), (12, 25), (12, 31)}
HOLDOUT_DAYS = 90


def build_features(df: pd.DataFrame):
    d = df["date"]
    out = pd.DataFrame(
        {
            "month": d.dt.month,
            "day_of_week": d.dt.dayofweek,
            "is_weekend": (d.dt.dayofweek >= 5).astype(int),
            "is_holiday": [int((m, day) in HOLIDAYS) for m, day in zip(d.dt.month, d.dt.day)],
        }
    )
    for c in CATEGORIES:
        out[f"cat_{c}"] = (df["category"] == c).astype(int)
    return out[FEATURES].to_numpy()


def build() -> GradientBoostingRegressor:
    return GradientBoostingRegressor(
        n_estimators=300, learning_rate=0.05, max_depth=3, subsample=0.8, random_state=42
    )


def main():
    if not DATA.exists():
        raise SystemExit("Run generate_demand.py first")
    df = pd.read_csv(DATA, parse_dates=["date"])

    cutoff = df["date"].max() - pd.Timedelta(days=HOLDOUT_DAYS)
    train, test = df[df["date"] <= cutoff], df[df["date"] > cutoff]

    check = build().fit(build_features(train), train["bookings"])
    predicted = check.predict(build_features(test))
    baseline = test["category"].map(train.groupby("category")["bookings"].mean())

    print(f"Held-out window: last {HOLDOUT_DAYS} days ({len(test)} rows)")
    print(f"Gradient boosting MAE:      {mean_absolute_error(test['bookings'], predicted):.3f} bookings/day")
    print(f"Category-mean baseline MAE: {mean_absolute_error(test['bookings'], baseline):.3f} bookings/day")
    print("Note: metrics are on synthetic data and do not represent real-world performance.")

    final = build().fit(build_features(df), df["bookings"])
    MODEL.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({"model": final, "features": FEATURES, "categories": CATEGORIES}, MODEL)
    print("Saved", MODEL)


if __name__ == "__main__":
    main()
