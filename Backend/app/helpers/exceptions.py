class ResourceNotFoundError(Exception):
    """Indica que um recurso solicitado não foi encontrado."""


class ConflictError(Exception):
    """Indica conflito com o estado atual (por exemplo, e-mail já cadastrado)."""


class AuthenticationError(Exception):
    """Indica falha de autenticação."""
