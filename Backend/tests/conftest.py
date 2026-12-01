import pytest

from app import create_app
from app.extensions import db


class TestConfig:
    TESTING = True
    SECRET_KEY = "test-secret"
    SQLALCHEMY_DATABASE_URI = "sqlite://"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    CORS_ORIGINS = ["http://localhost"]


@pytest.fixture()
def app():
    app = create_app(TestConfig)
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture()
def client(app):
    """Cliente já logado com um usuário de teste (o cookie de sessão fica guardado)."""
    client = app.test_client()
    response = client.post(
        "/api/v1/auth/register",
        json={"name": "Teste", "email": "teste@example.com", "password": "senha-segura-123"},
    )
    assert response.status_code == 201
    return client
