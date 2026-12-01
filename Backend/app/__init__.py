"""Aplicação Planning."""

from flask import Flask
from flask_cors import CORS

from app.cache import cache
from app.config import Config
from app.extensions import db, migrate
from app.routes import api


def create_app(config_object: type[Config] = Config) -> Flask:
    """Cria e configura a aplicação Flask."""
    app = Flask(__name__)
    app.config.from_object(config_object)

    db.init_app(app)
    migrate.init_app(app, db)
    cache.init_app(app)
    CORS(app, origins=app.config["CORS_ORIGINS"])

    app.register_blueprint(api, url_prefix="/api/v1")

    @app.get("/health")
    def health_check():
        return {"status": "ok", "service": "planning-backend"}, 200

    return app
