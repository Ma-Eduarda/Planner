from sqlalchemy import Select, select

from app.extensions import db
from app.models import Activity, ActivityFrequency, ActivityStatus


class ActivityRepository:
    """Centraliza todas as consultas e persistências de atividades."""

    def list(
        self,
        user_id: int,
        frequency: ActivityFrequency | None = None,
        status: ActivityStatus | None = None,
    ) -> list[Activity]:
        statement: Select = (
            select(Activity)
            .where(Activity.user_id == user_id)
            .order_by(Activity.due_date.asc().nulls_last(), Activity.id.desc())
        )
        if frequency:
            statement = statement.where(Activity.frequency == frequency)
        if status:
            statement = statement.where(Activity.status == status)
        return list(db.session.scalars(statement).all())

    def get_by_id(self, user_id: int, activity_id: int) -> Activity | None:
        statement = select(Activity).where(Activity.id == activity_id, Activity.user_id == user_id)
        return db.session.scalars(statement).first()

    def create(self, activity: Activity) -> Activity:
        db.session.add(activity)
        db.session.commit()
        return activity

    def update(self, activity: Activity) -> Activity:
        db.session.commit()
        return activity

    def delete(self, activity: Activity) -> None:
        db.session.delete(activity)
        db.session.commit()
