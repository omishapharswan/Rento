"""Trains the review sentiment model (TF-IDF + Logistic Regression) on SYNTHETIC data.
The backend loads ml/models/sentiment.joblib automatically when it exists."""
from pathlib import Path

import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "synthetic" / "reviews.csv"
MODEL = ROOT / "models" / "sentiment.joblib"

SAMPLES = [
    "Great scooter, clean and smooth. Friendly owner, highly recommend!",
    "Terrible experience. Dirty bike, rude staff and it was overpriced.",
    "not good at all",
    "It was okay, nothing special.",
]


def main():
    if not DATA.exists():
        raise SystemExit("Run generate_reviews.py first")
    df = pd.read_csv(DATA)
    x_train, x_test, y_train, y_test = train_test_split(
        df["text"], df["label"], test_size=0.2, random_state=42, stratify=df["label"]
    )
    pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True)),
        ("clf", LogisticRegression(max_iter=1000, C=2.0)),
    ])
    pipeline.fit(x_train, y_train)

    print(classification_report(y_test, pipeline.predict(x_test), digits=3))
    print("Note: metrics are on synthetic data and do not represent real-world performance.\n")
    for sample in SAMPLES:
        print(f"{pipeline.predict([sample])[0]:>8} | {sample}")

    MODEL.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, MODEL)
    print("\nSaved", MODEL)


if __name__ == "__main__":
    main()
