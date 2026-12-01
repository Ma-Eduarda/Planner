from app.helpers.exceptions import AuthenticationError, ConflictError
from app.models import User
from app.repositories import UserRepository
from app.schemas import LoginSchema, RegisterSchema


class AuthService:
    """Casos de uso de cadastro e login."""

    def __init__(self, repository: UserRepository | None = None):
        self.repository = repository or UserRepository()

    def register(self, data: RegisterSchema) -> User:
        email = data.email.strip().lower()
        if self.repository.get_by_email(email):
            raise ConflictError("E-mail já cadastrado")
        user = User(name=data.name.strip(), email=email)
        user.set_password(data.password)
        return self.repository.create(user)

    def login(self, data: LoginSchema) -> User:
        user = self.repository.get_by_email(data.email.strip().lower())
        if user is None or not user.check_password(data.password):
            raise AuthenticationError("E-mail ou senha incorretos")
        return user

    def get_user(self, user_id: int) -> User:
        user = self.repository.get_by_id(user_id)
        if user is None:
            raise AuthenticationError("Usuário não encontrado")
        return user
