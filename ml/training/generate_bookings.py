"""Generates SYNTHETIC booking records for training the suspicious-booking detector.
Normal rows come from template distributions. Anomalies are injected and labelled,
and the labels are used ONLY to evaluate the model. State this in the report."""
import csv
import random
from pathlib import Path

SEED = 42
N_ROWS = 4000
ANOMALY_RATE = 0.04
OUT = Path(__file__).resolve().parents[1] / "data" / "synthetic" / "bookings.csv"

FIELDS = ["lead_time_hours", "duration_hours", "amount", "hour_of_day", "user_bookings_24h", "is_anomaly"]
DAY_PRICES = [150, 400, 800, 1800, 3200]
DURATIONS = [3, 4, 6, 8, 10, 24, 24, 24, 48, 48, 72, 96, 120, 168]


def normal_row(rng: random.Random) -> dict:
    duration = rng.choice(DURATIONS)
    amount = rng.choice(DAY_PRICES) * max(duration / 24, 0.4) * rng.uniform(0.95, 1.1)
    return {
        "lead_time_hours": round(min(720.0, max(1.0, rng.expovariate(1 / 72))), 1),
        "duration_hours": duration,
        "amount": round(amount, 2),
        "hour_of_day": int(min(23, max(0, rng.gauss(12, 3.5)))),
        "user_bookings_24h": rng.choices([1, 2, 3], weights=[85, 12, 3])[0],
        "is_anomaly": 0,
    }


def anomaly_row(rng: random.Random) -> dict:
    row = normal_row(rng)
    kind = rng.choice(["burst", "night_high_value", "extreme_duration"])
    if kind == "burst":
        row["user_bookings_24h"] = rng.randint(6, 15)
        row["lead_time_hours"] = round(rng.uniform(1, 3), 1)
    elif kind == "night_high_value":
        row["hour_of_day"] = rng.randint(0, 4)
        row["amount"] = round(row["amount"] * rng.uniform(5, 10), 2)
        row["lead_time_hours"] = round(rng.uniform(1, 2), 1)
    else:
        row["duration_hours"] = rng.randint(400, 900)
        row["amount"] = round(rng.choice(DAY_PRICES) * row["duration_hours"] / 24, 2)
        row["lead_time_hours"] = round(rng.uniform(1, 2), 1)
    row["is_anomaly"] = 1
    return row


def main():
    rng = random.Random(SEED)
    rows = [anomaly_row(rng) if rng.random() < ANOMALY_RATE else normal_row(rng) for _ in range(N_ROWS)]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with OUT.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)
    flagged = sum(r["is_anomaly"] for r in rows)
    print(f"Wrote {len(rows)} synthetic bookings ({flagged} injected anomalies) to {OUT}")


if __name__ == "__main__":
    main()
