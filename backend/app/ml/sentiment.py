import re
from functools import lru_cache
from pathlib import Path

MODEL_PATH = Path(__file__).resolve().parents[3] / "ml" / "models" / "sentiment.joblib"

POSITIVE = {
    "good", "great", "excellent", "amazing", "awesome", "clean", "smooth", "friendly", "helpful",
    "easy", "perfect", "love", "loved", "best", "recommend", "recommended", "comfortable", "reliable",
    "fast", "affordable", "value", "nice", "polite", "happy", "superb", "well", "maintained",
}
NEGATIVE = {
    "bad", "poor", "terrible", "awful", "worst", "dirty", "rude", "slow", "broken", "late",
    "overpriced", "expensive", "scam", "problem", "issue", "issues", "damaged", "unsafe", "noisy",
    "leak", "leaking", "refused", "unhelpful", "disappointed", "disappointing", "waste", "cancelled",
}
NEGATIONS = {"not", "no", "never", "dont", "didnt", "isnt", "wasnt", "wont"}


@lru_cache(maxsize=1)
def _load_model():
    if not MODEL_PATH.exists():
        return None
    try:
        import joblib

        return joblib.load(MODEL_PATH)
    except Exception:
        return None


def _lexicon(text: str) -> tuple[str, float]:
    tokens = re.findall(r"[a-z']+", text.lower().replace("'", ""))
    pos = neg = 0
    for i, tok in enumerate(tokens):
        flipped = i > 0 and tokens[i - 1] in NEGATIONS
        if tok in POSITIVE:
            neg, pos = (neg + 1, pos) if flipped else (neg, pos + 1)
        elif tok in NEGATIVE:
            pos, neg = (pos + 1, neg) if flipped else (pos, neg + 1)
    total = pos + neg
    score = (pos - neg) / total if total else 0.0
    if score > 0.2:
        return "positive", round(score, 3)
    if score < -0.2:
        return "negative", round(score, 3)
    return "neutral", round(score, 3)


def analyze_sentiment(text: str) -> tuple[str, float]:
    """Returns (label, score in [-1, 1]). Uses the trained TF-IDF + LogisticRegression model when present, else a lexicon fallback."""
    if not text or not text.strip():
        return "neutral", 0.0
    model = _load_model()
    if model is not None:
        try:
            classes = list(model.classes_)
            probs = dict(zip(classes, model.predict_proba([text])[0]))
            label = str(model.predict([text])[0])
            score = float(probs.get("positive", 0.0) - probs.get("negative", 0.0))
            return label, round(score, 3)
        except Exception:
            pass
    return _lexicon(text)
