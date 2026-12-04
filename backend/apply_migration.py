"""Run one SQL migration file: python apply_migration.py migrations/NAME.sql"""
import sys
from pathlib import Path

from sqlalchemy import text

from app.core.database import SessionLocal


def main() -> int:
    if SessionLocal is None or len(sys.argv) != 2:
        print("Need DATABASE_URL and one .sql file path")
        return 1
    sql = Path(sys.argv[1]).read_text(encoding="utf-8-sig")
    with SessionLocal() as db:
        for statement in filter(str.strip, sql.split(";")):
            db.execute(text(statement))
        db.commit()
    print("Migration applied")
    return 0


if __name__ == "__main__":
    sys.exit(main())
