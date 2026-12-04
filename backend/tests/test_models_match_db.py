import pytest
from sqlalchemy import text

from app.core.database import Base, SessionLocal

if SessionLocal is None:
    pytest.skip("DATABASE_URL is not set", allow_module_level=True)

import app.main  # noqa: F401  (registers all models)


def test_models_match_database():
    with SessionLocal() as db:
        columns = db.execute(text(
            "select table_name, column_name, is_nullable, column_default "
            "from information_schema.columns where table_schema = 'public'")).all()
        labels = db.execute(text(
            "select t.typname, e.enumlabel from pg_type t "
            "join pg_enum e on e.enumtypid = t.oid "
            "join pg_namespace n on n.oid = t.typnamespace where n.nspname = 'public'")).all()

    problems = []
    for table in Base.metadata.sorted_tables:
        actual = {c.column_name: c for c in columns if c.table_name == table.name}
        mapped = {c.name for c in table.columns}
        problems += [f"{table.name}.{n} not in database" for n in mapped - set(actual)]
        problems += [f"{table.name}.{n} required but not in model" for n, c in actual.items()
                     if n not in mapped and c.is_nullable == "NO" and c.column_default is None]
        for column in table.columns:
            values = getattr(column.type, "enums", None)
            if values:
                allowed = {r.enumlabel for r in labels if r.typname == column.type.name}
                problems += [f"{column.type.name} label '{v}' not in database"
                             for v in values if v not in allowed]
    assert not problems, "\n".join(sorted(set(problems)))
