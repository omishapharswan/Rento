"""Generates all synthetic datasets and trains every ML model in order.
Usage from the repo root: python scripts/train_all.py
All data is SYNTHETIC. Outputs go to ml/data/synthetic and ml/models."""
import subprocess
import sys
from pathlib import Path

TRAINING = Path(__file__).resolve().parents[1] / "ml" / "training"
STEPS = [
    "generate_reviews.py",
    "train_sentiment.py",
    "generate_bookings.py",
    "train_anomaly.py",
    "generate_demand.py",
    "train_demand.py",
]


def main():
    for step in STEPS:
        print(f"\n=== {step} ===", flush=True)
        result = subprocess.run([sys.executable, str(TRAINING / step)])
        if result.returncode != 0:
            raise SystemExit(f"{step} failed with exit code {result.returncode}")
    print("\nAll models trained.")


if __name__ == "__main__":
    main()
