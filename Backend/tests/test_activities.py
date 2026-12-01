def test_create_and_list_activity(client):
    response = client.post(
        "/api/v1/activities",
        json={"title": "Estudar sistemas distribuídos", "frequency": "weekly", "due_date": "2026-12-01"},
    )

    assert response.status_code == 201
    assert response.json["data"]["status"] == "pending"

    response = client.get("/api/v1/activities?frequency=weekly")
    assert response.status_code == 200
    assert len(response.json["data"]) == 1


def test_rejects_invalid_activity(client):
    response = client.post("/api/v1/activities", json={"title": "", "frequency": "yearly"})
    assert response.status_code == 422
