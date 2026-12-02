import hashlib
import hmac
from decimal import Decimal

from app.services.payments import compute_signature, to_paise, verify_signature


def test_to_paise_whole_rupees():
    assert to_paise(Decimal("800.00")) == 80000


def test_to_paise_rounds_half_up():
    assert to_paise(Decimal("10.005")) == 1001


def test_signature_matches_hmac_sha256():
    expected = hmac.new(b"secret", b"order_1|pay_1", hashlib.sha256).hexdigest()
    assert compute_signature("order_1", "pay_1", "secret") == expected


def test_valid_signature_accepted():
    sig = compute_signature("order_1", "pay_1", "secret")
    assert verify_signature("order_1", "pay_1", sig, "secret") is True


def test_tampered_signature_rejected():
    sig = compute_signature("order_1", "pay_1", "secret")
    assert verify_signature("order_1", "pay_2", sig, "secret") is False


def test_wrong_secret_rejected():
    sig = compute_signature("order_1", "pay_1", "secret")
    assert verify_signature("order_1", "pay_1", sig, "other") is False
