# Base de dados

O backend usa Postgres simples (sem extensão PostGIS — localização guardada como
latitude/longitude, ver `backend/README.md`). Para desenvolvimento local, `backend/docker-compose.yml`
já provisiona um container `postgres:16`; em alternativa, `DATABASE_URL=sqlite:///db.sqlite3`
funciona sem qualquer instalação para desenvolvimento e testes.
