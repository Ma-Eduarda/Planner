from app.cache import cache
from app.helpers.exceptions import ResourceNotFoundError
from app.models import Activity, ActivityFrequency, ActivityStatus
from app.repositories import ActivityRepository
from app.schemas import ActivityCreateSchema, ActivityUpdateSchema


def cache_key(user_id: int) -> str:
    """Chave do cache: a lista completa de atividades de um usuário."""
    return f"activities:user:{user_id}"


class ActivityService:
    """Contém os casos de uso e regras de negócio das atividades.

    Cache (cache-aside): a lista completa de cada usuário fica guardada no Redis.
    Criar, editar ou excluir grava no banco e depois apaga essa chave, para a
    próxima consulta trazer os dados atualizados.
    """

    def __init__(self, repository: ActivityRepository | None = None):
        self.repository = repository or ActivityRepository()

    def list_activities(
        self,
        user_id: int,
        frequency: ActivityFrequency | None = None,
        status: ActivityStatus | None = None,
    ) -> tuple[list[dict], str]:
        """Devolve (atividades, estado do cache): "HIT", "MISS" ou "BYPASS"."""
        use_cache = frequency is None and status is None  # o cache só vale sem filtros

        if use_cache:
            cached = cache.get_json(cache_key(user_id))
            if cached is not None:
                return cached, "HIT"

        activities = self.repository.list(user_id, frequency=frequency, status=status)
        items = [activity.to_dict() for activity in activities]
        if not use_cache:
            return items, "BYPASS"

        cache.set_json(cache_key(user_id), items)
        return items, "MISS" if cache.active else "BYPASS"

    def get_activity(self, user_id: int, activity_id: int) -> Activity:
        activity = self.repository.get_by_id(user_id, activity_id)
        if activity is None:
            raise ResourceNotFoundError("Atividade não encontrada")
        return activity

    def create_activity(self, user_id: int, data: ActivityCreateSchema) -> Activity:
        activity = Activity(user_id=user_id, **data.model_dump())
        activity = self.repository.create(activity)
        cache.delete(cache_key(user_id))
        return activity

    def update_activity(
        self, user_id: int, activity_id: int, data: ActivityUpdateSchema
    ) -> Activity:
        activity = self.get_activity(user_id, activity_id)
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(activity, field, value)
        activity = self.repository.update(activity)
        cache.delete(cache_key(user_id))
        return activity

    def delete_activity(self, user_id: int, activity_id: int) -> None:
        self.repository.delete(self.get_activity(user_id, activity_id))
        cache.delete(cache_key(user_id))
