import pytest

from conftest import location_payload

from ..models import MissingPerson

pytestmark = pytest.mark.django_db


def create_missing_person(client, **overrides):
    payload = {
        "full_name": "Mateus Ndala",
        "age": 8,
        "disappeared_at": "2026-09-05T13:00:00Z",
        "sex": "male",
        "location": location_payload(),
    }
    payload.update(overrides)
    return client.post("/api/v1/missing-persons/", payload, format="json")


def test_create_requires_authentication(api_client):
    response = create_missing_person(api_client)
    assert response.status_code == 401


def test_create_and_retrieve(auth_client):
    response = create_missing_person(auth_client)
    assert response.status_code == 201
    assert response.data["status"] == "active"
    assert response.data["location"]["province"] == "Luanda"


def test_minor_location_hidden_from_public(auth_client, api_client):
    create_missing_person(auth_client)
    response = api_client.get("/api/v1/missing-persons/1/")
    assert response.data["location"]["latitude"] is None


def test_adult_location_visible_when_public(auth_client, api_client):
    create_missing_person(auth_client, age=35)
    response = api_client.get("/api/v1/missing-persons/1/")
    assert response.data["location"]["latitude"] == location_payload()["latitude"]


def test_only_owner_can_mark_located(auth_client, api_client, other_user):
    create_missing_person(auth_client)
    api_client.force_authenticate(other_user)
    response = api_client.post("/api/v1/missing-persons/1/mark_located/")
    assert response.status_code == 403


def test_owner_can_mark_located(auth_client):
    create_missing_person(auth_client)
    response = auth_client.post("/api/v1/missing-persons/1/mark_located/")
    assert response.status_code == 200
    assert MissingPerson.objects.get(pk=1).status == MissingPerson.Status.LOCATED


def test_rejected_case_hidden_from_public_list(auth_client, api_client):
    create_missing_person(auth_client)
    person = MissingPerson.objects.get(pk=1)
    person.status = MissingPerson.Status.REJECTED
    person.save()

    response = api_client.get("/api/v1/missing-persons/")
    assert response.data["count"] == 0
