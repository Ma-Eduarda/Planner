from functools import wraps

from flask import session


def login_required(view):
    """Antes de rodar a rota, confere se existe um usuário logado (cookie de sessão)."""

    @wraps(view)
    def wrapped(*args, **kwargs):
        if "user_id" not in session:
            return {"error": "Faça login para continuar"}, 401
        return view(*args, **kwargs)

    return wrapped


def current_user_id() -> int:
    """Id do usuário logado. Use só em rotas protegidas por login_required."""
    return session["user_id"]
