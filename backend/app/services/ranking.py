"""Shop ranking: Bayesian-average rating + review sentiment + cancellation reliability.
Pure functions, no database access. Weights are documented in the project report."""

W_RATING = 0.60
W_SENTIMENT = 0.25
W_RELIABILITY = 0.15

PRIOR_WEIGHT = 10.0
DEFAULT_PRIOR_MEAN = 3.5
CANCELLATION_SMOOTHING = 5


def _clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def bayesian_average(
    avg_rating: float,
    review_count: int,
    prior_mean: float = DEFAULT_PRIOR_MEAN,
    prior_weight: float = PRIOR_WEIGHT,
) -> float:
    """Shrinks a shop's average toward the global mean when it has few reviews."""
    n = max(review_count, 0)
    return (prior_weight * prior_mean + n * avg_rating) / (prior_weight + n)


def cancellation_rate(cancelled: int, total: int, smoothing: int = CANCELLATION_SMOOTHING) -> float:
    """Smoothed so one cancelled booking out of one does not read as a 100 percent rate."""
    if total <= 0:
        return 0.0
    return max(cancelled, 0) / (total + smoothing)


def rank_score(
    avg_rating: float,
    review_count: int,
    avg_sentiment: float | None,
    cancel_rate: float,
    prior_mean: float = DEFAULT_PRIOR_MEAN,
) -> float:
    """Returns a score from 0 to 100. Higher is better."""
    bayes = bayesian_average(avg_rating, review_count, prior_mean)
    rating_part = _clamp((bayes - 1.0) / 4.0, 0.0, 1.0)
    sentiment_part = (_clamp(avg_sentiment if avg_sentiment is not None else 0.0, -1.0, 1.0) + 1.0) / 2.0
    reliability_part = 1.0 - _clamp(cancel_rate, 0.0, 1.0)
    score = W_RATING * rating_part + W_SENTIMENT * sentiment_part + W_RELIABILITY * reliability_part
    return round(score * 100.0, 1)
