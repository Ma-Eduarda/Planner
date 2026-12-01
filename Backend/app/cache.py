import json
import logging
from typing import Any

import redis

logger = logging.getLogger(__name__)


class CacheService:
    """Camada fina sobre o Redis (ElastiCache na AWS).

    Se o Redis estiver desligado ou fora do ar, a API continua funcionando
    consultando apenas o banco (RDS).
    """

    def __init__(self) -> None:
        self._client = None
        self.enabled = False
        self.default_timeout = 300

    def init_app(self, app, client=None) -> None:
        self.enabled = bool(app.config.get("CACHE_ENABLED", False))
        self.default_timeout = int(app.config.get("CACHE_DEFAULT_TIMEOUT", 300))
        if client is not None:
            self._client = client
        elif self.enabled:
            self._client = redis.Redis.from_url(
                app.config["REDIS_URL"],
                decode_responses=True,
                socket_connect_timeout=1,
                socket_timeout=1,
            )
        else:
            self._client = None

    @property
    def active(self) -> bool:
        return self.enabled and self._client is not None

    def get_json(self, key: str) -> Any | None:
        if not self.active:
            return None
        try:
            raw = self._client.get(key)
        except redis.RedisError:
            logger.warning("Redis indisponível ao ler %s; usando o banco", key)
            return None
        return json.loads(raw) if raw is not None else None

    def set_json(self, key: str, value: Any) -> None:
        if not self.active:
            return
        try:
            self._client.set(key, json.dumps(value), ex=self.default_timeout)
        except redis.RedisError:
            logger.warning("Redis indisponível ao gravar %s", key)

    def delete(self, key: str) -> None:
        if not self.active:
            return
        try:
            self._client.delete(key)
        except redis.RedisError:
            logger.warning("Redis indisponível ao apagar %s", key)


cache = CacheService()
