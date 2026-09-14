# FIND-ME

Plataforma para publicar, procurar e acompanhar casos de pessoas desaparecidas e encontradas em
Angola, com app mobile em React Native (Expo) e API em Django/DRF. Ver requisitos completos do
MVP em [docs/REQUISITOS_MVP.md](docs/REQUISITOS_MVP.md).

## Estrutura

- `mobile/`: aplicação React Native (Expo, TypeScript) — ver `mobile/README.md`.
- `backend/`: API Django/DRF — ver `backend/README.md`.
- `backend/apps/`: `accounts`, `locations`, `missing_persons`, `found_persons`, `sightings`,
  `engagement`, `chat`, `search`, `reports`, `moderation`, `notifications`.
- `api/`: schema OpenAPI é servido em runtime pelo backend (`/api/v1/schema/`, `/api/v1/docs/`).
- `database/`: notas de configuração do PostgreSQL.
- `docs/`: documentação de produto (requisitos do MVP).

## Arranque rápido

```bash
# Backend
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements/development.txt
DATABASE_URL=sqlite:///db.sqlite3 python manage.py migrate
DATABASE_URL=sqlite:///db.sqlite3 python manage.py runserver

# Mobile (noutro terminal)
cd mobile && npm install
cp .env.example .env   # ajustar EXPO_PUBLIC_API_URL para o IP da máquina
npm run start
```
# Find-me
