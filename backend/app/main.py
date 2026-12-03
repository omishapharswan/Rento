from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import admin, auth, bookings, forecast, kyc, owner, payments, ranking, recommendations, reviews, shops, vehicles
from app.core.config import settings

app = FastAPI(title="Rento API", version="0.12.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(kyc.router)
app.include_router(shops.router)
app.include_router(ranking.router)
app.include_router(recommendations.router)
app.include_router(vehicles.router)
app.include_router(bookings.router)
app.include_router(payments.router)
app.include_router(owner.router)
app.include_router(reviews.router)
app.include_router(forecast.router)
app.include_router(admin.router)


@app.get("/health")
def health():
    return {"status": "ok"}
