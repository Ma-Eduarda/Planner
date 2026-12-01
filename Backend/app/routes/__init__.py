from flask import Blueprint

api = Blueprint("api", __name__)

from app.routes import activities, auth  # noqa: E402, F401
