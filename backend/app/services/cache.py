"""Tiny in-process TTL cache for expensive read endpoints (admin analytics)."""

import time
from typing import Any, Callable

_store: dict[str, tuple[float, Any]] = {}


def get_or_set(key: str, ttl: float, factory: Callable[[], Any]) -> Any:
    now = time.monotonic()
    hit = _store.get(key)
    if hit and hit[0] > now:
        return hit[1]
    value = factory()
    _store[key] = (now + ttl, value)
    return value


def invalidate(prefix: str = "") -> None:
    for key in [k for k in _store if k.startswith(prefix)]:
        _store.pop(key, None)
