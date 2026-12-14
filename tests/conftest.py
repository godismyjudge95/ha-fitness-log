"""Shared fixtures for Fitness Log tests."""

from __future__ import annotations

from collections.abc import Generator
from unittest.mock import AsyncMock, patch

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.fitness_log.const import DOMAIN


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Let Home Assistant load the integration from custom_components."""


@pytest.fixture(autouse=True)
def patch_frontend() -> Generator[None]:
    """The card register needs HTTP and Lovelace storage, which tests do not set up."""
    with patch(
        "custom_components.fitness_log.frontend.async_register_frontend",
        new=AsyncMock(),
    ):
        yield


@pytest.fixture(autouse=True)
def patch_statistics() -> Generator[None]:
    """Recorder is not running in these tests."""
    with patch("custom_components.fitness_log.services.import_days"):
        yield


@pytest.fixture
def entry(hass) -> MockConfigEntry:
    """A Fitness Log config entry with default options."""
    mock = MockConfigEntry(domain=DOMAIN, title="Fitness Log", data={}, options={})
    mock.add_to_hass(hass)
    return mock


@pytest.fixture
async def setup_entry(hass, entry: MockConfigEntry) -> MockConfigEntry:
    """Fitness Log, set up."""
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry
