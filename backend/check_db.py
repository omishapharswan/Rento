from sqlalchemy import text

from app.core.database import SessionLocal


def main():
    if SessionLocal is None:
        raise SystemExit("DATABASE_URL is not set in backend/.env")
    db = SessionLocal()
    try:
        print("Connected:", db.execute(text("select version()")).scalar())
        print("PostGIS:", db.execute(text("select postgis_version()")).scalar())
        tables = db.execute(text("select table_name from information_schema.tables where table_schema='public' order by 1")).scalars().all()
        print("Tables:", ", ".join(tables) if tables else "none (run schema.sql first)")
    finally:
        db.close()


if __name__ == "__main__":
    main()
