import pytest

pytestmark = pytest.mark.django_db


def create_missing_person(client):
    return client.post(
        "/api/v1/missing-persons/",
        {
            "full_name": "Mateus Ndala",
            "age": 8,
            "disappeared_at": "2026-09-05T13:00:00Z",
            "location": {
                "latitude": -8.9,
                "longitude": 13.3,
                "province": "Luanda",
                "municipality": "Viana",
                "neighborhood": "Capalanga",
            },
        },
        format="json",
    )


def test_follow_toggles(auth_client, other_user, api_client):
    create_missing_person(auth_client)
    api_client.force_authenticate(other_user)

    first = api_client.post("/api/v1/engagement/cases/missing/1/follow/")
    assert first.data["data"]["following"] is True

    second = api_client.post("/api/v1/engagement/cases/missing/1/follow/")
    assert second.data["data"]["following"] is False


def test_my_follows_lists_followed_case(auth_client, other_user, api_client):
    create_missing_person(auth_client)
    api_client.force_authenticate(other_user)
    api_client.post("/api/v1/engagement/cases/missing/1/follow/")

    response = api_client.get("/api/v1/engagement/my-follows/")
    assert len(response.data["data"]) == 1
    assert response.data["data"][0]["case_type"] == "missing"


def test_share_increments_public_counter(auth_client, api_client):
    create_missing_person(auth_client)
    response = api_client.post("/api/v1/engagement/cases/missing/1/share/")
    assert response.data["data"]["share_count"] == 1
