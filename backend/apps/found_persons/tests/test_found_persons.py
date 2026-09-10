import pytest

from conftest import location_payload

pytestmark = pytest.mark.django_db


def create_found_person(client, **overrides):
    payload = {
        "age_bracket": "child",
        "found_at": "2026-09-06T16:30:00Z",
        "physical_state": ["healthy"],
        "location": location_payload(province="Luanda", municipality="Cazenga"),
        "shelter_status": "with_finder",
        "commitment_confirmed": True,
    }
    payload.update(overrides)
    return client.post("/api/v1/found-persons/", payload, format="json")


def test_requires_commitment_confirmation(auth_client):
    response = create_found_person(auth_client, commitment_confirmed=False)
    assert response.status_code == 400


def test_create_defaults_to_unidentified_display_name(auth_client):
    response = create_found_person(auth_client)
    assert response.status_code == 201
    assert response.data["display_name"] == "Pessoa não identificada"


def test_candidates_matches_by_age_and_location(auth_client, other_user, api_client):
    api_client.force_authenticate(other_user)
    api_client.post(
        "/api/v1/missing-persons/",
        {
            "full_name": "Mateus Ndala",
            "age": 8,
            "disappeared_at": "2026-09-05T13:00:00Z",
            "location": location_payload(province="Luanda", municipality="Viana"),
        },
        format="json",
    )

    create_found_person(auth_client)
    response = auth_client.get("/api/v1/found-persons/1/candidates/")
    assert response.status_code == 200
    assert len(response.data["data"]) == 1
    assert response.data["data"][0]["missing_person"]["full_name"] == "Mateus Ndala"
