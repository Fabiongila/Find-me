# Find-Me Backend

API Django + Django REST Framework do MVP Find-Me, organizada por domínio em `apps/`.

## Apps

- `accounts` — utilizadores e autenticação JWT.
- `locations` — ponto geográfico (latitude/longitude) partilhado pelas ocorrências.
- `missing_persons` — registo e ciclo de vida de pessoas desaparecidas.
- `found_persons` — registo e ciclo de vida de pessoas encontradas/acolhidas.
- `sightings` — pistas/avistamentos associados a um caso.
- `engagement` — seguir casos e contador de partilhas.
- `chat` — conversas privadas por caso, com polling (sem WebSockets).
- `search` — pesquisa unificada (desaparecidos + encontrados).
- `reports` — denúncias sobre casos, pistas ou utilizadores.
- `moderation` — ações administrativas (resolver denúncias, bloquear utilizadores).
- `notifications` — notificações internas geradas pelos eventos acima.

## Base de dados

Por omissão, `DATABASE_URL` aponta para Postgres (`postgres://` — sem PostGIS: a localização
é guardada como `latitude`/`longitude` simples, com distância calculada em Python via fórmula
de haversine em `common/utils.py`). Para desenvolvimento local sem instalar Postgres, pode
usar SQLite substituindo a variável de ambiente:

```bash
DATABASE_URL=sqlite:///db.sqlite3 python manage.py migrate
```

Para produção/Docker, `docker-compose.yml` já sobe um Postgres 16 simples (imagem oficial,
sem necessidade de compilar nada).

## Desenvolvimento

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements/development.txt
cp .env.example .env   # ajustar DATABASE_URL/DJANGO_SECRET_KEY conforme necessário
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

A API fica disponível em `/api/v1/`, o schema OpenAPI em `/api/v1/schema/` (Swagger UI em
`/api/v1/docs/`), e o Django Admin em `/admin/`.

## Testes

```bash
DATABASE_URL=sqlite:///test.sqlite3 python -m pytest
```
