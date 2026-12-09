"""Plain-language summary of the admin dashboard numbers."""

import json

from app.services import llm

RANGE_LABEL = {"today": "today", "7d": "the last 7 days", "30d": "the last 30 days", "90d": "the last 90 days"}

SYSTEM_PROMPT = (
    "You are a marketplace analyst for a vehicle rental platform in India. "
    "Given dashboard metrics as JSON, write exactly 3 or 4 short plain sentences: the main trend, "
    "any anomaly worth attention, and one concrete thing to improve. No bullet points, no markdown. "
    "Use the rupee sign for money."
)


def _pct(cur: float, prev: float) -> float | None:
    if not prev:
        return None
    return (cur - prev) / prev * 100


def _rate(part: float, whole: float) -> float:
    return part / whole * 100 if whole else 0.0


def compact_stats(d: dict) -> dict:
    cur, prev, totals = d["current"], d["previous"], d["totals"]
    top = d.get("top_shops") or []
    types = d.get("vehicle_types") or []
    return {
        "period": RANGE_LABEL.get(d["range"], d["range"]),
        "bookings": cur["bookings"],
        "bookings_prev": prev["bookings"],
        "success_rate_pct": round(_rate(cur["success"], cur["bookings"]), 1),
        "success_rate_prev_pct": round(_rate(prev["success"], prev["bookings"]), 1),
        "cancellation_rate_pct": round(_rate(cur["cancelled"], cur["bookings"]), 1),
        "revenue": float(cur["revenue"]),
        "revenue_prev": float(prev["revenue"]),
        "signups": cur["signups"],
        "shops_pending": totals["shops_pending"],
        "top_shop": top[0]["name"] if top else None,
        "top_vehicle_type": types[0]["category"] if types else None,
    }


def rule_summary(s: dict) -> str:
    if not s["bookings"]:
        return (
            f"No bookings were made in {s['period']}. "
            + (f"{s['shops_pending']} shop(s) are waiting for approval, which could add supply. " if s["shops_pending"] else "")
            + "Try a wider date range or promote the demo accounts to generate activity."
        )
    sentences = []
    change = _pct(s["bookings"], s["bookings_prev"])
    if change is None:
        sentences.append(f"Rento received {s['bookings']} booking requests in {s['period']}, worth ₹{s['revenue']:,.0f} in confirmed revenue.")
    else:
        direction = "up" if change >= 0 else "down"
        sentences.append(
            f"Booking requests are {direction} {abs(change):.0f}% versus the previous period ({s['bookings']} vs {s['bookings_prev']}), "
            f"with ₹{s['revenue']:,.0f} in confirmed revenue."
        )
    sentences.append(f"The ride success rate is {s['success_rate_pct']:.0f}% and {s['cancellation_rate_pct']:.0f}% of requests were cancelled.")
    if s["cancellation_rate_pct"] >= 15:
        sentences.append("Cancellations are high, so check whether shops respond to requests quickly and keep availability accurate.")
    elif s["success_rate_pct"] < 60:
        sentences.append("Many requests are not being confirmed; nudging shops to accept or reject faster would lift conversions.")
    elif s["top_shop"]:
        sentences.append(f"{s['top_shop']} leads on volume and {s['top_vehicle_type'] or 'two-wheelers'} are the most booked type.")
    if s["shops_pending"]:
        sentences.append(f"{s['shops_pending']} shop(s) are pending approval; reviewing them adds more vehicles to the marketplace.")
    elif s["signups"]:
        sentences.append(f"{s['signups']} new users signed up, so a first-booking offer could convert more of them.")
    return " ".join(sentences[:4])


def summarize(dashboard: dict) -> tuple[str, str]:
    stats = compact_stats(dashboard)
    text = llm.chat(SYSTEM_PROMPT, json.dumps(stats), max_tokens=220)
    if text:
        return text, "llm"
    return rule_summary(stats), "rules"
