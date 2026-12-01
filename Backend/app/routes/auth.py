from flask import session

from app.helpers.auth import current_user_id, login_required
from app.helpers.exceptions import AuthenticationError, ConflictError
from app.helpers.http import success, validate_json
from app.routes import api
from app.schemas import LoginSchema, RegisterSchema
from app.services import AuthService

auth_service = AuthService()


@api.post("/auth/register")
@validate_json(RegisterSchema)
def register(payload: RegisterSchema):
    try:
        user = auth_service.register(payload)
    except ConflictError as error:
        return {"error": str(error)}, 409
    session["user_id"] = user.id  # deixa o usuário logado
    return success(user.to_dict(), 201)


@api.post("/auth/login")
@validate_json(LoginSchema)
def login(payload: LoginSchema):
    try:
        user = auth_service.login(payload)
    except AuthenticationError as error:
        return {"error": str(error)}, 401
    session["user_id"] = user.id
    return success(user.to_dict())


@api.post("/auth/logout")
def logout():
    session.clear()
    return "", 204


@api.get("/auth/me")
@login_required
def me():
    """Devolve o usuário logado (o site usa para saber se já existe login)."""
    try:
        user = auth_service.get_user(current_user_id())
    except AuthenticationError as error:
        session.clear()
        return {"error": str(error)}, 401
    return success(user.to_dict())
