from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.shop import Shop
from app.models.user import User
from app.schemas.ai import SmartSearchIn, SmartSearchOut
from app.services import smart_search
from app.services.cities import CITY_COORDS

router = APIRouter(prefix="/ai", tags=["ai"])


@router.post("/smart-search", response_model=SmartSearchOut)
def parse_search(data: SmartSearchIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    listed = list(db.scalars(select(Shop.city).where(Shop.status == "approved").distinct()).all())
    known = sorted(set(listed) | {c.title() for c in CITY_COORDS if " " not in c})
    filters, source = smart_search.parse(data.query, known)
    return SmartSearchOut(**filters, source=source)
