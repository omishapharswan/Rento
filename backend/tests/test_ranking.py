from app.services.ranking import bayesian_average, cancellation_rate, rank_score


def test_no_reviews_returns_prior_mean():
    assert bayesian_average(0.0, 0, 3.5) == 3.5


def test_few_reviews_are_pulled_toward_prior():
    assert bayesian_average(5.0, 1, 3.5) < 3.7


def test_many_reviews_approach_own_rating():
    assert bayesian_average(5.0, 1000, 3.5) > 4.9


def test_established_shop_beats_new_perfect_shop():
    established = rank_score(4.8, 200, 0.8, 0.02)
    newcomer = rank_score(5.0, 2, 0.9, 0.0)
    assert established > newcomer


def test_cancellations_lower_score():
    assert rank_score(4.5, 50, 0.5, 0.0) > rank_score(4.5, 50, 0.5, 0.4)


def test_sentiment_raises_score():
    assert rank_score(4.5, 50, 0.9, 0.05) > rank_score(4.5, 50, -0.9, 0.05)


def test_missing_sentiment_is_neutral():
    assert rank_score(4.0, 20, None, 0.0) == rank_score(4.0, 20, 0.0, 0.0)


def test_score_stays_between_0_and_100():
    for args in [(5.0, 100000, 1.0, 0.0), (1.0, 100000, -1.0, 1.0), (0.0, 0, None, 0.0)]:
        assert 0.0 <= rank_score(*args) <= 100.0


def test_cancellation_rate_without_bookings_is_zero():
    assert cancellation_rate(0, 0) == 0.0


def test_cancellation_rate_is_smoothed():
    assert cancellation_rate(1, 1) < 0.2
    assert cancellation_rate(5, 5) == 0.5
