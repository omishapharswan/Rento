"""Hybrid vehicle recommender: content-based similarity blended with booking popularity.
Pure functions, no database access. Weights are fixed and documented in the project report.
This is weighted scoring, not a trained model, so there is no joblib file for it."""
import math
from collections.abc import Collection, Iterable, Mapping, Sequence
from dataclasses import dataclass

CONDITION_QUALITY = {"excellent": 1.0, "good": 0.75, "fair": 0.4, "needs_service": 0.1}

# Content similarity weights (sum to 1.0)
W_CATEGORY = 0.45
W_PRICE = 0.30
W_CONDITION = 0.15
W_BRAND = 0.10

# Hybrid blend (sum to 1.0)
W_CONTENT = 0.65
W_POPULARITY = 0.35

# A price ratio of 4x or more counts as completely dissimilar
PRICE_SPAN = math.log(4.0)


@dataclass(frozen=True)
class VehicleFeatures:
    id: str
    category: str
    price_per_day: float
    condition: str
    brand: str | None = None
    is_available: bool = True


@dataclass(frozen=True)
class Recommendation:
    vehicle_id: str
    score: float
    content_score: float | None
    popularity_score: float
    method: str


def _log_price(price: float) -> float:
    return math.log(max(price, 1.0))


def similarity(a: VehicleFeatures, b: VehicleFeatures) -> float:
    """Content-based similarity in [0, 1] from category, price, condition and brand."""
    category = 1.0 if a.category == b.category else 0.0
    gap = abs(_log_price(a.price_per_day) - _log_price(b.price_per_day))
    price = 1.0 - min(1.0, gap / PRICE_SPAN)
    condition = 1.0 - abs(CONDITION_QUALITY.get(a.condition, 0.5) - CONDITION_QUALITY.get(b.condition, 0.5))
    same_brand = bool(a.brand and b.brand and a.brand.strip().lower() == b.brand.strip().lower())
    brand = 1.0 if same_brand else 0.0
    score = W_CATEGORY * category + W_PRICE * price + W_CONDITION * condition + W_BRAND * brand
    return round(score, 4)


def profile_similarity(candidate: VehicleFeatures, seeds: Sequence[VehicleFeatures]) -> float:
    """Mean similarity between a candidate and the vehicles a user has shown interest in."""
    if not seeds:
        return 0.0
    return round(sum(similarity(candidate, s) for s in seeds) / len(seeds), 4)


def popularity_score(count: int, max_count: int) -> float:
    """Log-scaled booking count in [0, 1], so a few very popular vehicles do not dominate."""
    if count <= 0 or max_count <= 0:
        return 0.0
    return round(min(1.0, math.log1p(count) / math.log1p(max_count)), 4)


def recommend(
    candidates: Iterable[VehicleFeatures],
    booking_counts: Mapping[str, int],
    seeds: Sequence[VehicleFeatures],
    limit: int = 6,
    exclude_ids: Collection[str] = frozenset(),
) -> list[Recommendation]:
    """With seeds: hybrid of content similarity and popularity. Without seeds (cold start): popularity only.
    Unavailable and excluded vehicles are skipped. Ties are broken by vehicle condition."""
    pool = list(candidates)
    max_count = max((booking_counts.get(c.id, 0) for c in pool), default=0)

    ranked = []
    for c in pool:
        if not c.is_available or c.id in exclude_ids:
            continue
        pop = popularity_score(booking_counts.get(c.id, 0), max_count)
        if seeds:
            content = profile_similarity(c, seeds)
            score = W_CONTENT * content + W_POPULARITY * pop
            method = "hybrid"
        else:
            content = None
            score = pop
            method = "popularity"
        ranked.append((c, Recommendation(c.id, round(score, 4), content, pop, method)))

    ranked.sort(key=lambda item: (-item[1].score, -CONDITION_QUALITY.get(item[0].condition, 0.5), item[0].id))
    return [rec for _, rec in ranked[: max(limit, 0)]]
