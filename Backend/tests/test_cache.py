from app.cache import cache


class FakeRedis:
    """Redis em memória, para testar o cache sem um servidor real."""

    def __init__(self):
        self.store = {}

    def get(self, key):
        return self.store.get(key)

    def set(self, key, value, ex=None):
        self.store[key] = value
        return True

    def delete(self, key):
        self.store.pop(key, None)


def new_activity(client, **extra):
    body = {"title": "Estudar Redis", "frequency": "weekly", "due_date": "2026-12-01"}
    body.update(extra)
    response = client.post("/api/v1/activities", json=body)
    assert response.status_code == 201
    return response


def test_category_and_time_are_saved(client):
    response = new_activity(client, category="Saúde", due_time="19:30")

    assert response.json["data"]["category"] == "Saúde"
    assert response.json["data"]["due_time"] == "19:30:00"


def test_default_category_is_pessoal(client):
    assert new_activity(client).json["data"]["category"] == "Pessoal"


def test_cache_hit_miss_and_invalidation(app, client):
    app.config["CACHE_ENABLED"] = True
    cache.init_app(app, client=FakeRedis())

    assert client.get("/api/v1/activities").headers["X-Cache"] == "MISS"
    assert client.get("/api/v1/activities").headers["X-Cache"] == "HIT"

    new_activity(client)  # criar apaga o cache

    response = client.get("/api/v1/activities")
    assert response.headers["X-Cache"] == "MISS"
    assert len(response.json["data"]) == 1


def test_cache_is_separate_for_each_user(app, client):
    app.config["CACHE_ENABLED"] = True
    cache.init_app(app, client=FakeRedis())
    new_activity(client)
    client.get("/api/v1/activities")  # guarda a lista do primeiro usuário

    other = app.test_client()
    other.post(
        "/api/v1/auth/register",
        json={"name": "Bia", "email": "bia@example.com", "password": "senha-segura-123"},
    )
    response = other.get("/api/v1/activities")

    assert response.headers["X-Cache"] == "MISS"
    assert response.json["data"] == []


def test_filters_bypass_the_cache(app, client):
    app.config["CACHE_ENABLED"] = True
    cache.init_app(app, client=FakeRedis())

    response = client.get("/api/v1/activities?frequency=weekly")

    assert response.headers["X-Cache"] == "BYPASS"
