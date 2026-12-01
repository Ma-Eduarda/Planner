from functools import wraps
from typing import Callable

from flask import jsonify, request
from pydantic import ValidationError


def validate_json(schema):
    """Valida o corpo JSON da requisição antes de chamar a rota."""

    def decorator(view: Callable):
        @wraps(view)
        def wrapped(*args, **kwargs):
            try:
                payload = schema.model_validate(request.get_json(silent=True) or {})
            except ValidationError as error:
                # Remove "input" e "ctx" para não devolver o que foi digitado (ex.: a senha)
                details = [
                    {key: value for key, value in item.items() if key not in ("input", "ctx")}
                    for item in error.errors()
                ]
                return jsonify({"error": "Dados inválidos", "details": details}), 422
            return view(payload, *args, **kwargs)

        return wrapped

    return decorator


def success(data: dict | list, status_code: int = 200):
    """Padroniza respostas de sucesso da API."""
    return jsonify({"data": data}), status_code
