from app.ml.sentiment import analyze_sentiment


def test_positive_review():
    label, score = analyze_sentiment("Great scooter, clean and smooth. Friendly owner, highly recommend!")
    assert label == "positive" and score > 0


def test_negative_review():
    label, score = analyze_sentiment("Terrible experience. Dirty bike, rude staff and it was overpriced.")
    assert label == "negative" and score < 0


def test_negation_flips_polarity():
    label, _ = analyze_sentiment("not good at all")
    assert label == "negative"


def test_empty_text_is_neutral():
    assert analyze_sentiment("   ") == ("neutral", 0.0)
