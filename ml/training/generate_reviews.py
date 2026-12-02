"""Generates SYNTHETIC vehicle-rental reviews for training the sentiment model.
All text is template-generated, not real customer data. State this in the report."""
import csv
import random
from pathlib import Path

SEED = 42
PER_CLASS = 700
LABEL_NOISE = 0.03
OUT = Path(__file__).resolve().parents[1] / "data" / "synthetic" / "reviews.csv"

VEHICLES = ["scooter", "bike", "car", "SUV", "cycle", "Activa", "Royal Enfield", "Thar", "Swift"]

PARTS = {
    "positive": {
        "open": [
            "Great experience.", "Really happy with this rental.", "Excellent service.",
            "Smooth and easy booking.", "Loved the ride.", "Superb shop.",
        ],
        "vehicle": [
            "The {v} was clean and well maintained.", "The {v} ran perfectly the whole trip.",
            "The {v} was in excellent condition.", "Got a comfortable {v} at a fair price.",
            "Good condition and a good price for the {v}.",
        ],
        "staff": [
            "The owner was friendly and helpful.", "Staff were polite and quick with the paperwork.",
            "Pickup and return took just a few minutes.", "Very reliable and affordable, will rent again.",
        ],
        "close": ["Highly recommend!", "Would definitely recommend.", "Best rental in town.", "Great value for money."],
        "minor": ["Only small issue was the old helmet.", "Parking near the shop was a bit tight."],
    },
    "negative": {
        "open": [
            "Terrible experience.", "Very disappointed with this shop.", "Worst rental I have used.",
            "Would not recommend.", "Poor service overall.",
        ],
        "vehicle": [
            "The {v} was dirty and poorly maintained.", "The {v} broke down halfway through the trip.",
            "The {v} had brake issues and felt unsafe.", "The {v} was damaged and noisy.",
            "The {v} was not good at all.",
        ],
        "staff": [
            "The owner was rude and unhelpful.", "They refused to return my deposit.",
            "Pickup was late and staff ignored my calls.", "Overpriced for what you get, felt like a scam.",
            "The service was not good at all.",
        ],
        "close": ["Total waste of money.", "Avoid this place.", "Never going back.", "Very disappointing."],
        "minor": ["Location was convenient though.", "The booking page was easy to use though."],
    },
    "neutral": {
        "open": ["It was an okay rental.", "Average experience.", "Nothing special.", "Decent shop overall."],
        "vehicle": [
            "The {v} was fine but a little worn.", "The {v} did the job, nothing more.",
            "Average {v}, worked as expected.", "The {v} was okay for the price.",
        ],
        "staff": [
            "Pickup was on time but the paperwork was slow.", "Staff were average, neither fast nor slow.",
            "Not great, not bad.", "Price was fair and the process was normal.",
        ],
        "close": ["Might rent again, might not.", "It was just fine.", "Ok for a short trip."],
    },
}


def make_review(label: str, rng: random.Random) -> str:
    p = PARTS[label]
    sentences = [rng.choice(p["vehicle"]).format(v=rng.choice(VEHICLES))]
    if rng.random() < 0.7:
        sentences.append(rng.choice(p["staff"]))
    if rng.random() < 0.6:
        sentences.insert(0, rng.choice(p["open"]))
    if rng.random() < 0.5:
        sentences.append(rng.choice(p["close"]))
    if p.get("minor") and rng.random() < 0.2:
        sentences.insert(rng.randrange(len(sentences) + 1), rng.choice(p["minor"]))
    return " ".join(sentences)


def rating_for(label: str, rng: random.Random) -> int:
    if label == "positive":
        return rng.choice([4, 5, 5])
    if label == "negative":
        return rng.choice([1, 1, 2])
    return rng.choice([2, 3, 3, 3, 4])


def main():
    rng = random.Random(SEED)
    labels = list(PARTS)
    rows = []
    for label in labels:
        for _ in range(PER_CLASS):
            text = make_review(label, rng)
            final = label
            if rng.random() < LABEL_NOISE:
                final = rng.choice([l for l in labels if l != label])
            rows.append({"text": text, "label": final, "rating": rating_for(label, rng)})
    rng.shuffle(rows)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with OUT.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["text", "label", "rating"])
        writer.writeheader()
        writer.writerows(rows)
    print(f"Wrote {len(rows)} synthetic reviews to {OUT}")


if __name__ == "__main__":
    main()
