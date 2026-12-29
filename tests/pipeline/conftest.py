"""
pytest configuration for pipeline tests.
Defines shared fixtures and markers.
"""

import pytest


def pytest_configure(config):
    config.addinivalue_line(
        "markers",
        "slow: marks tests that take more than a few seconds (spatial joins, etc.)"
    )
