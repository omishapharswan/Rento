import importlib.util
from pathlib import Path

import pytest

SCRIPT = Path(__file__).resolve().parents[2] / "scripts" / "write_env.py"
spec = importlib.util.spec_from_file_location("write_env", SCRIPT)
write_env = importlib.util.module_from_spec(spec)
spec.loader.exec_module(write_env)

TEMPLATE = "postgresql://postgres.abc123:[YOUR-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres"


def test_password_is_url_encoded():
    url = write_env.build_database_url(TEMPLATE, "p@ss#w/rd")
    assert ":p%40ss%23w%2Frd@" in url
    assert url.endswith(":5432/postgres?sslmode=require")


@pytest.mark.parametrize("bad", [
    TEMPLATE.replace(":5432", ":6543"),
    "postgresql://postgres:x@db.abc123.supabase.co:5432/postgres",
    "not a url",
])
def test_non_session_pooler_is_rejected(bad):
    with pytest.raises(ValueError):
        write_env.build_database_url(bad, "x")


def test_jwt_secret_kept_or_generated():
    strong = "a" * 40
    assert write_env.keep_or_new_secret(strong) == strong
    assert len(write_env.keep_or_new_secret("change-me")) >= 32


def test_parse_env_skips_comments():
    assert write_env.parse_env("# c\nA=1\n\nB=x=y\n") == {"A": "1", "B": "x=y"}
