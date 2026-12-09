"""Turns a natural-language vehicle query into structured filters."""

import re

from app.services import llm

CATEGORY_WORDS: dict[str, tuple[str, ...]] = {
    "scooter": ("scooter", "scooty", "activa", "jupiter", "moped", "vespa"),
    "bike": ("bike", "motorcycle", "motorbike", "bullet", "enfield", "pulsar", "ktm", "himalayan"),
    "car": ("car", "sedan", "hatchback", "swift", "i20", "city", "baleno"),
    "suv": ("suv", "jeep", "thar", "scorpio", "fortuner", "creta", "innova", "xuv"),
    "bicycle": ("bicycle", "cycle", "cycling", "mtb"),
}
NUMBER_WORDS = {"one": 1, "a": 1, "an": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "week": 7}

SYSTEM_PROMPT = (
    "You convert vehicle rental search queries from India into JSON filters. "
    'Reply with JSON only: {"category": one of "bicycle","scooter","bike","car","suv" or null, '
    '"max_price": number (maximum rupees per day) or null, "city": string or null, '
    '"days": integer or null, "hours": integer or null}. '
    "A motorcycle is a bike. Prices are per day unless the user says per hour."
)


def _price(text: str) -> float | None:
    m = re.search(r"(?:under|below|less than|upto|up to|max(?:imum)?|within|budget|<)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(k)?", text)
    if not m:
        m = re.search(r"(?:rs\.?|inr|₹)\s*(\d+(?:\.\d+)?)\s*(k)?", text)
    if not m:
        return None
    value = float(m.group(1)) * (1000 if m.group(2) else 1)
    return value if value > 0 else None


def _duration(text: str) -> tuple[int | None, int | None]:
    if "weekend" in text:
        return 2, None
    m = re.search(r"(\d+|one|two|three|four|five|six|seven|a|an)\s*(day|days|hour|hours|hr|hrs|week|weeks)\b", text)
    if not m:
        return None, None
    raw, unit = m.group(1), m.group(2)
    n = int(raw) if raw.isdigit() else NUMBER_WORDS.get(raw, 1)
    if unit.startswith("h"):
        return None, n
    if unit.startswith("week"):
        return n * 7, None
    return n, None


def _city(text: str, cities: list[str]) -> str | None:
    for city in sorted(cities, key=len, reverse=True):
        if re.search(rf"\b{re.escape(city.lower())}\b", text):
            return city
    m = re.search(r"\b(?:in|at|near|around)\s+([a-z][a-z ]{2,20}?)(?:\s+(?:for|under|below|with|on)\b|$|[,.])", text)
    return m.group(1).strip().title() if m else None


def parse_rules(query: str, cities: list[str]) -> dict:
    text = query.lower().strip()
    category = next((c for c, words in CATEGORY_WORDS.items() if any(re.search(rf"\b{w}s?\b", text) for w in words)), None)
    days, hours = _duration(text)
    return {"category": category, "max_price": _price(text), "city": _city(text, cities), "days": days, "hours": hours}


def _clean_llm(data: dict, cities: list[str]) -> dict:
    category = data.get("category")
    if category not in CATEGORY_WORDS:
        category = None

    def num(key: str, cast):
        try:
            value = cast(data.get(key))
            return value if value and value > 0 else None
        except (TypeError, ValueError):
            return None

    city = data.get("city") if isinstance(data.get("city"), str) else None
    if city:
        match = next((c for c in cities if c.lower() == city.strip().lower()), None)
        city = match or city.strip().title()
    return {"category": category, "max_price": num("max_price", float), "city": city, "days": num("days", int), "hours": num("hours", int)}


def parse(query: str, cities: list[str]) -> tuple[dict, str]:
    data = llm.chat_json(SYSTEM_PROMPT, f"Known cities: {', '.join(cities)}\nQuery: {query}")
    if data is not None:
        return _clean_llm(data, cities), "llm"
    return parse_rules(query, cities), "rules"
