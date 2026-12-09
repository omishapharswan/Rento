"""Approximate city centres, used when a shop is registered without exact coordinates."""

CITY_COORDS: dict[str, tuple[float, float]] = {
    "delhi": (28.6139, 77.2090),
    "new delhi": (28.6139, 77.2090),
    "mumbai": (19.0760, 72.8777),
    "bengaluru": (12.9716, 77.5946),
    "bangalore": (12.9716, 77.5946),
    "goa": (15.4909, 73.8278),
    "jaipur": (26.9124, 75.7873),
    "pune": (18.5204, 73.8567),
    "hyderabad": (17.3850, 78.4867),
    "chennai": (13.0827, 80.2707),
    "kolkata": (22.5726, 88.3639),
    "manali": (32.2432, 77.1892),
    "rishikesh": (30.0869, 78.2676),
    "udaipur": (24.5854, 73.7125),
    "dehradun": (30.3165, 78.0322),
    "chandigarh": (30.7333, 76.7794),
    "ahmedabad": (23.0225, 72.5714),
    "kochi": (9.9312, 76.2673),
    "mysuru": (12.2958, 76.6394),
    "leh": (34.1526, 77.5771),
}

DEFAULT_COORDS = CITY_COORDS["delhi"]


def coords_for(city: str) -> tuple[float, float]:
    return CITY_COORDS.get(city.strip().lower(), DEFAULT_COORDS)
