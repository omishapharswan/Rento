"""Delete rows created by the smoke test (emails starting with 'smoke.')."""
from sqlalchemy import text

from app.core.database import SessionLocal

USERS = "select id from users where email like 'smoke.%@rento-demo.com'"
SHOPS = f"select id from shops where owner_id in ({USERS})"
VEHICLES = f"select id from vehicles where shop_id in ({SHOPS})"
BOOKINGS = f"select id from bookings where user_id in ({USERS}) or vehicle_id in ({VEHICLES})"

STATEMENTS = [
    f"delete from reviews where user_id in ({USERS})",
    f"delete from payments where booking_id in ({BOOKINGS})",
    f"delete from bookings where id in ({BOOKINGS})",
    f"delete from vehicles where shop_id in ({SHOPS})",
    f"delete from shops where owner_id in ({USERS})",
    f"delete from kyc_verifications where user_id in ({USERS})",
    "delete from users where email like 'smoke.%@rento-demo.com'",
]


def cleanup():
    if SessionLocal is None:
        return
    try:
        with SessionLocal() as db:
            for statement in STATEMENTS:
                db.execute(text(statement))
            db.commit()
    except Exception as exc:
        print(f"WARNING: cleanup failed: {type(exc).__name__}: {str(exc).splitlines()[0]}")


if __name__ == "__main__":
    cleanup()
    print("Cleanup finished")
