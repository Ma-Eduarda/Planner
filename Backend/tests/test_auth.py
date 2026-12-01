def register(client, email, name="Ana"):
    return client.post(
        "/api/v1/auth/register",
        json={"name": name, "email": email, "password": "senha-segura-123"},
    )


def test_register_logs_the_user_in(client):
    response = client.get("/api/v1/auth/me")

    assert response.status_code == 200
    assert response.json["data"]["email"] == "teste@example.com"
    assert "password_hash" not in response.json["data"]


def test_register_rejects_duplicate_email(app, client):
    response = register(app.test_client(), "TESTE@example.com")

    assert response.status_code == 409


def test_register_validation_does_not_echo_password(app):
    response = app.test_client().post(
        "/api/v1/auth/register", json={"name": "Ana", "email": "invalido", "password": "curta"}
    )

    assert response.status_code == 422
    assert "curta" not in response.get_data(as_text=True)


def test_login_and_logout(app, client):
    other = app.test_client()
    wrong = other.post("/api/v1/auth/login", json={"email": "teste@example.com", "password": "errada"})
    right = other.post(
        "/api/v1/auth/login", json={"email": "teste@example.com", "password": "senha-segura-123"}
    )

    assert wrong.status_code == 401
    assert right.status_code == 200
    assert other.get("/api/v1/auth/me").status_code == 200

    assert other.post("/api/v1/auth/logout").status_code == 204
    assert other.get("/api/v1/auth/me").status_code == 401


def test_activities_require_login(app):
    anonymous = app.test_client()

    assert anonymous.get("/api/v1/activities").status_code == 401
    assert anonymous.post("/api/v1/activities", json={}).status_code == 401


def test_users_only_see_their_own_activities(app, client):
    body = {"title": "Só da Ana", "frequency": "daily", "due_date": "2026-12-01"}
    created = client.post("/api/v1/activities", json=body)
    activity_id = created.json["data"]["id"]

    other = app.test_client()
    register(other, "bia@example.com", name="Bia")

    assert other.get("/api/v1/activities").json["data"] == []
    assert other.get(f"/api/v1/activities/{activity_id}").status_code == 404
    assert other.delete(f"/api/v1/activities/{activity_id}").status_code == 404
    assert client.get(f"/api/v1/activities/{activity_id}").status_code == 200
