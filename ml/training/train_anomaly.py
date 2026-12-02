"""Trains the suspicious-booking detector (Isolation Forest) on SYNTHETIC data.
The backend loads ml/models/anomaly.joblib automatically when it exists.
Feature order must match backend/app/ml/anomaly.py."""
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.metrics import precision_score, recall_score
from sklearn.model_selection import train_test_split

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "synthetic" / "bookings.csv"
MODEL = ROOT / "models" / "anomaly.joblib"
FEATURES = ["lead_time_hours", "duration_hours", "amount", "hour_of_day", "user_bookings_24h"]
CONTAMINATION = 0.04


def build() -> IsolationForest:
    return IsolationForest(n_estimators=200, contamination=CONTAMINATION, random_state=42)


def main():
    if not DATA.exists():
        raise SystemExit("Run generate_bookings.py first")
    df = pd.read_csv(DATA)
    x = df[FEATURES].to_numpy()
    y = df["is_anomaly"].to_numpy()

    x_train, x_test, _, y_test = train_test_split(x, y, test_size=0.25, random_state=42, stratify=y)
    check = build().fit(x_train)
    predicted = (check.predict(x_test) == -1).astype(int)
    print(f"Held-out precision: {precision_score(y_test, predicted, zero_division=0):.3f}")
    print(f"Held-out recall:    {recall_score(y_test, predicted, zero_division=0):.3f}")
    print("Note: metrics are on synthetic data with injected anomalies and do not represent real-world performance.")

    final = build().fit(x)
    MODEL.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(final, MODEL)
    print("Saved", MODEL)


if __name__ == "__main__":
    main()
