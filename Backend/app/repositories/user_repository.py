from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.helpers.exceptions import ConflictError
from app.models import User


class UserRepository:
    """Centraliza as consultas e persistências de usuários."""

    def get_by_id(self, user_id: int) -> User | None:
        return db.session.get(User, user_id)

    def get_by_email(self, email: str) -> User | None:
        return db.session.scalars(select(User).where(User.email == email)).first()

    def create(self, user: User) -> User:
        db.session.add(user)
        try:
            db.session.commit()
        except IntegrityError:
            db.session.rollback()
            raise ConflictError("E-mail já cadastrado") from None
        return user
