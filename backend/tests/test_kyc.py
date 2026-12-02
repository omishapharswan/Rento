from app.services.kyc import MockKycProvider, get_provider


def test_start_returns_mock_reference():
    assert MockKycProvider().start("user-1").startswith("MOCK-")


def test_confirm_accepts_sandbox_code():
    provider = MockKycProvider()
    ref = provider.start("user-1")
    assert provider.confirm(ref, "123456") is True


def test_confirm_rejects_wrong_code():
    provider = MockKycProvider()
    ref = provider.start("user-1")
    assert provider.confirm(ref, "000000") is False


def test_confirm_rejects_foreign_reference():
    assert MockKycProvider().confirm("OTHER-abc", "123456") is False


def test_default_provider_is_mock():
    assert get_provider().name == "mock"
