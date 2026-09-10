import pytest

from apps.missing_persons.models import MissingPerson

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


def test_non_admin_cannot_list_reports(auth_client):
    response = auth_client.get("/api/v1/reports/")
    assert response.status_code == 403


def test_report_and_reject_case(auth_client, admin_user, api_client):
    create_missing_person(auth_client)
    response = auth_client.post(
        "/api/v1/reports/", {"target_type": "missing", "target_id": 1, "reason": "fake_or_hoax"}, format="json"
    )
    assert response.status_code == 201
    report_id = response.data["id"]

    api_client.force_authenticate(admin_user)
    resolve = api_client.post(
        f"/api/v1/moderation/reports/{report_id}/resolve/",
        {"action": "reject_case", "notes": "Confirmado como falso"},
        format="json",
    )
    assert resolve.status_code == 200
    assert MissingPerson.objects.get(pk=1).status == MissingPerson.Status.REJECTED


def test_block_user(admin_user, user, api_client):
    api_client.force_authenticate(admin_user)
    response = api_client.post(f"/api/v1/moderation/users/{user.id}/block/", {"reason": "Abuso"}, format="json")
    assert response.status_code == 200
    user.refresh_from_db()
    assert user.is_active is False


def test_block_user_from_case_report_blocks_the_case_owner(auth_client, admin_user, api_client, user):
    create_missing_person(auth_client)
    report = auth_client.post(
        "/api/v1/reports/", {"target_type": "missing", "target_id": 1, "reason": "fraud_or_extortion"}, format="json"
    )

    api_client.force_authenticate(admin_user)
    resolve = api_client.post(
        f"/api/v1/moderation/reports/{report.data['id']}/resolve/",
        {"action": "block_user", "notes": "Tentativa de extorsão"},
        format="json",
    )
    assert resolve.status_code == 200
    user.refresh_from_db()
    assert user.is_active is False


def test_blocked_users_list(admin_user, user, api_client):
    user.is_active = False
    user.save()
    api_client.force_authenticate(admin_user)
    response = api_client.get("/api/v1/moderation/blocked-users/")
    assert response.status_code == 200
    assert response.data["data"][0]["email"] == user.email


def test_stats_view(auth_client, admin_user, api_client):
    create_missing_person(auth_client)
    api_client.force_authenticate(admin_user)
    response = api_client.get("/api/v1/moderation/stats/")
    assert response.status_code == 200
    assert response.data["data"]["missing_by_status"]["active"] == 1
