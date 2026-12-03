"""Verify the live schema and dump columns/enums (no data, no secrets)."""
import sys
from pathlib import Path

from dotenv import dotenv_values
from sqlalchemy import create_engine, text

BACKEND = Path(__file__).resolve().parent
OUTPUT = BACKEND.parent / "docs" / "DB_ACTUAL_SCHEMA.txt"
TABLES = {"users", "kyc_verifications", "shops", "vehicles", "vehicle_images",
          "bookings", "payments", "reviews"}
EXTENSIONS = {"postgis", "btree_gist", "pgcrypto"}
DEMO_EMAIL = "demo.owner@rento-demo.com"


def main() -> int:
    url = dotenv_values(BACKEND / ".env", encoding="utf-8-sig").get("DATABASE_URL")
    if not url:
        print("DATABASE_URL missing in backend/.env")
        return 1
    try:
        with create_engine(url).connect() as conn:
            if "--has-demo" in sys.argv:
                found = conn.execute(text("select 1 from users where email = :e"),
                                     {"e": DEMO_EMAIL}).first()
                return 0 if found else 3
            extensions = {r[0] for r in conn.execute(text("select extname from pg_extension"))}
            columns = conn.execute(text(
                "select table_name, column_name, udt_name, is_nullable, column_default "
                "from information_schema.columns where table_schema = 'public' "
                "order by table_name, ordinal_position")).all()
            enums = conn.execute(text(
                "select t.typname, e.enumlabel from pg_type t "
                "join pg_enum e on e.enumtypid = t.oid "
                "order by t.typname, e.enumsortorder")).all()
    except Exception as exc:
        message = str(exc).replace(url, "[hidden]")
        print(f"Database error: {type(exc).__name__}: {message.splitlines()[0]}")
        return 1

    lines = ["COLUMNS"]
    lines += [f"{t}.{c} | {u} | nullable={n} | default={d}"
              for t, c, u, n, d in columns if t in TABLES]
    lines += ["", "ENUMS"] + [f"{name}: {label}" for name, label in enums]
    OUTPUT.write_text("\n".join(lines) + "\n", encoding="utf-8")

    missing_tables = TABLES - {row[0] for row in columns}
    missing_extensions = EXTENSIONS - extensions
    if missing_tables or missing_extensions:
        print(f"Missing tables: {sorted(missing_tables)}")
        print(f"Missing extensions: {sorted(missing_extensions)}")
        return 1
    print("Schema check OK. Columns written to docs/DB_ACTUAL_SCHEMA.txt")
    return 0


if __name__ == "__main__":
    sys.exit(main())
