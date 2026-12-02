import math
from datetime import datetime
from decimal import ROUND_HALF_UP, Decimal


def calculate_total(
    start: datetime,
    end: datetime,
    price_per_day: float | Decimal,
    price_per_hour: float | Decimal | None = None,
) -> Decimal:
    seconds = (end - start).total_seconds()
    if seconds <= 0:
        raise ValueError("end must be after start")
    hours = math.ceil(seconds / 3600)
    day_price = Decimal(str(price_per_day))

    if price_per_hour is not None and hours < 24:
        hourly_total = Decimal(str(price_per_hour)) * hours
        total = min(hourly_total, day_price)
    else:
        total = day_price * math.ceil(hours / 24)

    return total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
