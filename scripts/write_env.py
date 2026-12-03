"""Prompt for secrets and write backend/.env. Never prints secret values."""
import getpass
import re
import secrets
from pathlib import Path
from urllib.parse import quote

ENV_PATH = Path(__file__).resolve().parents[1] / "backend" / ".env"
URL_PATTERN = re.compile(
    r"^postgres(?:ql)?://(postgres\.[a-z0-9]+):.*@"
    r"([a-z0-9.-]+\.pooler\.supabase\.com):5432/([A-Za-z0-9_]+)(?:\?.*)?$"
)


def build_database_url(template: str, password: str) -> str:
    match = URL_PATTERN.match(template.strip().strip('"').strip("'"))
    if not match:
        raise ValueError("Not a Session pooler URI (host *.pooler.supabase.com, port 5432)")
    user, host, name = match.groups()
    return f"postgresql+psycopg2://{user}:{quote(password, safe='')}@{host}:5432/{name}?sslmode=require"


def parse_env(text: str) -> dict:
    values = {}
    for line in text.splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            values[key.strip()] = value.strip()
    return values


def keep_or_new_secret(current: str) -> str:
    if len(current) >= 32 and "change" not in current.lower():
        return current
    return secrets.token_urlsafe(48)


def ask(prompt: str, hidden: bool = False) -> str:
    reader = getpass.getpass if hidden else input
    while True:
        value = reader(prompt).strip()
        if value:
            return value


def main() -> None:
    old = parse_env(ENV_PATH.read_text(encoding="utf-8-sig")) if ENV_PATH.exists() else {}
    while True:
        template = ask("Session pooler URI (keep [YOUR-PASSWORD] in it): ")
        try:
            build_database_url(template, "x")
            break
        except ValueError as exc:
            print(exc)
    password = ask("Database password (hidden): ", hidden=True)

    values = dict(old)
    values["DATABASE_URL"] = build_database_url(template, password)
    values["JWT_SECRET"] = keep_or_new_secret(old.get("JWT_SECRET", ""))
    values["FRONTEND_ORIGIN"] = "http://localhost:3000"
    values.setdefault("JWT_ALGORITHM", "HS256")
    values.setdefault("ACCESS_TOKEN_EXPIRE_MINUTES", "1440")

    key_id = input("Razorpay TEST key id (Enter to skip): ").strip()
    if key_id.startswith("rzp_test_"):
        values["RAZORPAY_KEY_ID"] = key_id
        values["RAZORPAY_KEY_SECRET"] = ask("Razorpay TEST key secret (hidden): ", hidden=True)
    else:
        if key_id:
            print("Ignored: only rzp_test_ keys are accepted")
        for name in ("RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"):
            if not values.get(name, "").startswith(("rzp_test_",)) and name == "RAZORPAY_KEY_ID":
                values.pop("RAZORPAY_KEY_ID", None)
                values.pop("RAZORPAY_KEY_SECRET", None)

    ENV_PATH.write_text("".join(f"{k}={v}\n" for k, v in values.items()), encoding="utf-8")
    print("backend/.env written")


if __name__ == "__main__":
    main()

