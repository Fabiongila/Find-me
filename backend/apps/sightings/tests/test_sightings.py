import pytest

from apps.notifications.models import Notification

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


def test_sighting_requires_exactly_one_target(auth_client):
    create_missing_person(auth_client)
    response = auth_client.post(
        "/api/v1/sightings/",
        {"description": "Vi perto da padaria", "location_description": "Padaria", "seen_at": "2026-09-06T11:00:00Z"},
        format="json",
    )
    assert response.status_code == 400


def test_sighting_notifies_case_owner(auth_client, other_user, api_client):
    create_missing_person(auth_client)
    api_client.force_authenticate(other_user)
    response = api_client.post(
        "/api/v1/sightings/",
        {
            "missing_person": 1,
            "description": "Vi perto da padaria",
            "location_description": "Padaria",
            "seen_at": "2026-09-06T11:00:00Z",
        },
        format="json",
    )
    assert response.status_code == 201
    assert Notification.objects.filter(notification_type=Notification.NotificationType.SIGHTING_SUBMITTED).exists()


def test_contact_phone_only_visible_to_case_owner(auth_client, other_user, api_client):
    create_missing_person(auth_client)
    api_client.force_authenticate(other_user)
    api_client.post(
        "/api/v1/sightings/",
        {
            "missing_person": 1,
            "description": "Vi perto da padaria",
            "location_description": "Padaria",
            "seen_at": "2026-09-06T11:00:00Z",
            "contact_phone": "923456789",
        },
        format="json",
    )

    owner_view = auth_client.get("/api/v1/sightings/?missing_person=1")
    assert owner_view.data["results"][0]["contact_phone"] == "923456789"

    api_client.force_authenticate(None)
    public_view = api_client.get("/api/v1/sightings/?missing_person=1")
    assert public_view.data["results"][0]["contact_phone"] == ""
