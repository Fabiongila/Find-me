import pytest

pytestmark = pytest.mark.django_db


def test_register_and_login(api_client):
    response = api_client.post(
        "/api/v1/auth/register/",
        {"email": "new@example.com", "password": "SenhaForte123", "first_name": "Nova"},
        format="json",
    )
    assert response.status_code == 201

    response = api_client.post(
        "/api/v1/auth/login/", {"email": "new@example.com", "password": "SenhaForte123"}, format="json"
    )
    assert response.status_code == 200
    assert "access" in response.data


def test_me_requires_authentication(api_client):
    response = api_client.get("/api/v1/auth/me/")
    assert response.status_code == 401


def test_me_returns_current_user(auth_client, user):
    response = auth_client.get("/api/v1/auth/me/")
    assert response.status_code == 200
    assert response.data["email"] == user.email


def test_blocked_user_cannot_login(api_client, user):
    user.is_active = False
    user.save()
    response = api_client.post("/api/v1/auth/login/", {"email": user.email, "password": "SenhaForte123"}, format="json")
    assert response.status_code == 401
