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


def test_owner_cannot_start_conversation_with_self(auth_client):
    create_missing_person(auth_client)
    response = auth_client.post("/api/v1/chat/conversations/", {"case_type": "missing", "case_id": 1}, format="json")
    assert response.status_code == 400


def test_conversation_flow(auth_client, other_user, api_client):
    create_missing_person(auth_client)
    api_client.force_authenticate(other_user)

    conv = api_client.post("/api/v1/chat/conversations/", {"case_type": "missing", "case_id": 1}, format="json")
    assert conv.status_code == 201
    conversation_id = conv.data["data"]["id"]

    send = api_client.post(f"/api/v1/chat/conversations/{conversation_id}/messages/", {"text": "Vi o Mateus"}, format="json")
    assert send.status_code == 201

    owner_messages = auth_client.get(f"/api/v1/chat/conversations/{conversation_id}/messages/")
    assert len(owner_messages.data["data"]) == 1


def test_stranger_cannot_read_conversation(auth_client, other_user, api_client):
    create_missing_person(auth_client)
    api_client.force_authenticate(other_user)
    conv = api_client.post("/api/v1/chat/conversations/", {"case_type": "missing", "case_id": 1}, format="json")
    conversation_id = conv.data["data"]["id"]

    from apps.accounts.models import User

    stranger = User.objects.create_user(email="stranger@example.com", password="SenhaForte123")
    api_client.force_authenticate(stranger)
    response = api_client.get(f"/api/v1/chat/conversations/{conversation_id}/messages/")
    assert response.status_code == 403
