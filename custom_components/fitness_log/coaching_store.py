"""JSON store for coaching memory."""

from __future__ import annotations

from copy import deepcopy
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .coaching import COACHING_KEYS, empty_coaching, merge_coaching

COACHING_STORAGE_KEY = "fitness_log_coaching"
COACHING_STORAGE_VERSION = 1


class CoachingStore:
    """Agent coaching rules, notes, and the workout plan."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._store: Store[dict[str, Any]] = Store(
            hass, COACHING_STORAGE_VERSION, COACHING_STORAGE_KEY
        )
        self._data: dict[str, Any] = empty_coaching()

    async def async_load(self) -> None:
        raw = await self._store.async_load()
        if isinstance(raw, dict) and raw:
            known = {key: value for key, value in raw.items() if key in COACHING_KEYS}
            self._data = merge_coaching(empty_coaching(), known)
        else:
            self._data = empty_coaching()

    async def async_save(self) -> None:
        await self._store.async_save(deepcopy(self._data))

    def get(self) -> dict[str, Any]:
        return deepcopy(self._data)

    def put(self, document: dict[str, Any]) -> dict[str, Any]:
        self._data = deepcopy(document)
        return self.get()
