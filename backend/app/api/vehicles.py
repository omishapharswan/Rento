import uuid

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import require_role
from app.core.database import get_db
from app.models.shop import Shop, Vehicle
from app.models.user import User
from app.schemas.shop import VehicleOut
from app.schemas.vehicle import VehicleUpdate

router = APIRouter(prefix="/vehicles", tags=["vehicles"])


def _get_owned_vehicle(db: Session, vehicle_id: uuid.UUID, user: User) -> Vehicle:
    vehicle = db.get(Vehicle, vehicle_id)
    if vehicle is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    shop = db.get(Shop, vehicle.shop_id)
    if shop is None or (shop.owner_id != user.id and user.role != "admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your vehicle")
    return vehicle


@router.patch("/{vehicle_id}", response_model=VehicleOut)
def update_vehicle(
    vehicle_id: uuid.UUID,
    data: VehicleUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("owner", "admin")),
):
    vehicle = _get_owned_vehicle(db, vehicle_id, user)
    for field, value in data.model_dump(exclude_unset=True).items():
        if value is not None or field == "price_per_hour":
            setattr(vehicle, field, value)
    db.commit()
    db.refresh(vehicle)
    return VehicleOut.model_validate(vehicle)


@router.delete("/{vehicle_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_vehicle(
    vehicle_id: uuid.UUID,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("owner", "admin")),
):
    vehicle = _get_owned_vehicle(db, vehicle_id, user)
    db.delete(vehicle)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Vehicle has bookings. Mark it unavailable instead of deleting.",
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
