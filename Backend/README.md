# Planning Backend

API REST para um gerenciador de atividades diárias, semanais e mensais. O projeto usa Flask, PostgreSQL (compatível com AWS RDS) e Redis (compatível com AWS ElastiCache). Ele foi estruturado para ser executado em uma instância EC2 via Docker.

## Estrutura

```text
app/
├── helpers/      # validação HTTP, respostas e exceções comuns
├── models/       # entidades SQLAlchemy
├── repositories/ # operações de persistência e consultas ao banco
├── routes/       # endpoints HTTP versionados
├── services/     # casos de uso e regras de negócio
├── config.py     # variáveis de ambiente
├── extensions.py # banco e migrations
└── schemas.py    # validação de entrada
tests/            # testes automatizados
```

## Executar localmente

1. Crie o arquivo de configuração:

   ```bash
   cp .env.example .env
   ```

2. Suba a API, o PostgreSQL e o Redis:

   ```bash
   docker compose up --build
   ```

3. Crie as tabelas (em outro terminal):

   ```bash
   docker compose exec api flask --app wsgi:app db init
   docker compose exec api flask --app wsgi:app db migrate -m "create activities"
   docker compose exec api flask --app wsgi:app db upgrade
   ```

A API ficará disponível em `http://localhost:5000`. Verifique-a com `GET /health`.

## Endpoints iniciais

| Método | Rota | Finalidade |
| --- | --- | --- |
| `GET` | `/health` | Disponibilidade do serviço |
| `GET` | `/api/v1/activities` | Lista atividades; aceite `frequency` e `status` como filtros |
| `POST` | `/api/v1/activities` | Cria atividade |
| `GET` | `/api/v1/activities/{id}` | Busca uma atividade |
| `PATCH` | `/api/v1/activities/{id}` | Atualiza uma atividade |
| `DELETE` | `/api/v1/activities/{id}` | Remove uma atividade |

Exemplo de criação:

```bash
curl -X POST http://localhost:5000/api/v1/activities \
  -H 'Content-Type: application/json' \
  -d '{"title":"Revisar a disciplina","frequency":"weekly","due_date":"2026-12-01"}'
```

Frequências aceitas: `daily`, `weekly`, `monthly`. Status aceitos: `pending`, `completed`, `cancelled`.

## AWS

- **EC2:** execute o container da API e exponha a porta através de um Load Balancer ou grupo de segurança apropriado.
- **RDS:** configure `DATABASE_URL` com o endpoint PostgreSQL privado. Não exponha o RDS à internet.
- **ElastiCache:** configure `REDIS_URL` com o endpoint Redis privado; os próximos recursos de cache e filas podem usar essa conexão.
- **Segredos:** em produção, injete `SECRET_KEY`, `DATABASE_URL` e `REDIS_URL` via AWS Secrets Manager ou Parameter Store, nunca pelo Git.

## Desenvolvimento e testes

```bash
python -m venv .venv
source .venv/bin/activate
pip install -e '.[dev]'
pytest
ruff check .
```

Ou, caso prefira usar arquivos de requisitos:

```bash
pip install -r requirements-dev.txt
```

## Mudanças em relação à versão original (para encaixar no frontend)

O backend foi mantido na mesma estrutura (rotas, serviços, repositórios e modelos). O que mudou:

| Arquivo | O que mudou |
| --- | --- |
| `app/models/user.py` (novo) | Tabela de usuários, com a senha guardada criptografada |
| `app/models/activity.py` | Cada atividade pertence a um usuário (`user_id`) e ganhou `category` (texto, padrão `Pessoal`) e `due_time` (hora) |
| `app/schemas.py` | Validação de cadastro e login; `category` e `due_time` nas atividades |
| `app/routes/auth.py` (novo) | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout` e `GET /auth/me` |
| `app/services/auth_service.py`, `app/repositories/user_repository.py` (novos) | Regras e consultas de usuário |
| `app/helpers/auth.py` (novo) | `login_required`: só deixa passar quem está logado (cookie de sessão) |
| `app/routes/activities.py`, `app/services/activity_service.py`, `app/repositories/activity_repository.py` | Cada usuário só vê e altera as próprias atividades |
| `app/cache.py` (novo) | Funções do Redis (ElastiCache): ler, guardar e apagar. Se o Redis falhar, a API usa só o banco |
| `app/services/activity_service.py` | A lista de cada usuário passa pelo cache. Criar, editar e excluir apagam o cache dele |
| `app/routes/activities.py` | A listagem devolve o cabeçalho `X-Cache` (`HIT`, `MISS` ou `BYPASS`) |
| `app/helpers/http.py`, `app/helpers/exceptions.py` | Os erros de validação não devolvem mais o valor digitado (senha); dois erros novos |
| `app/config.py`, `app/__init__.py`, `.env.example` | Opção `CACHE_ENABLED` e inicialização do cache |
| `docker-compose.yml` | O banco usa a porta 5433 no computador, para não conflitar com um PostgreSQL já instalado |
| `tests/` | `conftest.py` agora entra com um usuário de teste; novos `test_auth.py` e `test_cache.py` |

O login usa o cookie de sessão do Flask (assinado com a `SECRET_KEY`). A categoria é só um texto livre no backend, então o frontend pode criar quantas categorias quiser sem mexer no banco.

Novos endpoints (todos em `/api/v1`; os de atividades agora exigem login):

| Método | Rota | Finalidade |
| --- | --- | --- |
| `POST` | `/auth/register` | Cria usuário e já deixa logado |
| `POST` | `/auth/login` | Entra |
| `POST` | `/auth/logout` | Sai |
| `GET` | `/auth/me` | Quem está logado |

### Atenção ao criar as tabelas

Rode os três comandos **na ordem** (o `init` primeiro). Se você já subiu uma versão anterior do projeto, apague o banco antigo antes:

```bash
docker compose down -v
docker compose up --build
# em outro terminal:
docker compose exec api flask --app wsgi:app db init
docker compose exec api flask --app wsgi:app db migrate -m "create activities"
docker compose exec api flask --app wsgi:app db upgrade
```

### Ver o cache funcionando

```bash
curl -i http://localhost:5000/api/v1/activities | grep -i x-cache   # 1ª vez: MISS
curl -i http://localhost:5000/api/v1/activities | grep -i x-cache   # 2ª vez: HIT
docker compose exec redis redis-cli --scan --pattern 'activities:*'  # a chave guardada no Redis
```
