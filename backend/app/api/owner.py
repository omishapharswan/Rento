from fastapi import APIRouter, Depends
from sqlalchemy import null, select
from sqlalchemy.orm import Session

from app.api.deps import require_role
from app.api.shops import _lat, _lng, _to_out
from app.core.database import get_db
from app.models.shop import Shop
from app.models.user import User
from app.schemas.shop import ShopOut

router = APIRouter(prefix="/owner", tags=["owner"])


@router.get("/shops", response_model=list[ShopOut])
def my_shops(db: Session = Depends(get_db), user: User = Depends(require_role("owner", "admin"))):
    stmt = select(Shop, _lat, _lng, null()).where(Shop.owner_id == user.id).order_by(Shop.created_at.desc())
    return [_to_out(s, la, ln, d) for s, la, ln, d in db.execute(stmt).all()]
