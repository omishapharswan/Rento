from app.ml.anomaly import _rule_based, score_booking


def test_rules_accept_normal_booking():
    assert _rule_based(72, 24, 800, 12, 1).is_suspicious is False


def test_rules_flag_booking_burst():
    assert _rule_based(1, 24, 800, 12, 8).is_suspicious is True


def test_rules_flag_night_last_minute_booking():
    assert _rule_based(1, 24, 800, 2, 1).is_suspicious is True


def test_rules_risk_grows_with_triggers():
    one = _rule_based(1, 24, 800, 12, 8)
    two = _rule_based(1, 24, 800, 2, 8)
    assert two.risk_score > one.risk_score


def test_scoring_accepts_normal_booking():
    result = score_booking(36, 24, 800, 12, 1)
    assert result.is_suspicious is False
    assert 0.0 <= result.risk_score <= 1.0


def test_scoring_flags_extreme_booking():
    result = score_booking(1, 800, 30000, 3, 12)
    assert result.is_suspicious is True
    assert result.method in ("isolation_forest", "rules")
