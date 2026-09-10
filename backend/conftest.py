import pytest
from django.core.cache import cache
from rest_framework.test import APIClient

from apps.accounts.models import User


@pytest.fixture(autouse=True)
def clear_throttle_cache():
    """DRF throttling state lives in the cache, which (unlike the DB) is not
    rolled back between tests — clear it so one test's requests don't count
    against another test's rate limit.
    """
    cache.clear()
    yield
    cache.clear()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def make_user(db):
    def _make(email="user@example.com", password="SenhaForte123", **kwargs):
        return User.objects.create_user(email=email, password=password, **kwargs)

    return _make


@pytest.fixture
def user(make_user):
    return make_user()


@pytest.fixture
def other_user(make_user):
    return make_user(email="other@example.com")


@pytest.fixture
def admin_user(make_user):
    return make_user(email="admin@example.com", is_staff=True, is_superuser=True)


@pytest.fixture
def auth_client(user):
    client = APIClient()
    client.force_authenticate(user)
    return client


def location_payload(**overrides):
    payload = {
        "latitude": -8.9042,
        "longitude": 13.3756,
        "address": "Mercado do 30",
        "province": "Luanda",
        "municipality": "Viana",
        "neighborhood": "Capalanga",
        "is_exact_public": True,
    }
    payload.update(overrides)
    return payload
