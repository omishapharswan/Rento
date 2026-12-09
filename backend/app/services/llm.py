"""Minimal client for any OpenAI-compatible chat completions endpoint.

Every caller must handle a None result by falling back to a rule-based answer,
so features keep working without a key or when the provider is down.
"""

import json
import logging

import httpx

from app.core.config import settings

log = logging.getLogger(__name__)


def is_enabled() -> bool:
    return bool(settings.llm_api_key)


def chat(system: str, user: str, *, json_mode: bool = False, max_tokens: int = 300) -> str | None:
    if not is_enabled():
        return None
    body: dict = {
        "model": settings.llm_model,
        "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
        "temperature": 0.2,
        "max_tokens": max_tokens,
    }
    if json_mode:
        body["response_format"] = {"type": "json_object"}
    try:
        res = httpx.post(
            f"{settings.llm_base_url.rstrip('/')}/chat/completions",
            json=body,
            headers={"Authorization": f"Bearer {settings.llm_api_key}"},
            timeout=12,
        )
        res.raise_for_status()
        return res.json()["choices"][0]["message"]["content"].strip()
    except (httpx.HTTPError, KeyError, IndexError, ValueError) as exc:
        log.warning("LLM call failed, using fallback: %s", type(exc).__name__)
        return None


def chat_json(system: str, user: str) -> dict | None:
    raw = chat(system, user, json_mode=True)
    if raw is None:
        return None
    try:
        start, end = raw.find("{"), raw.rfind("}")
        data = json.loads(raw[start : end + 1])
        return data if isinstance(data, dict) else None
    except ValueError:
        return None
