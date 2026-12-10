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

## Hospedagem no Render

O ficheiro `render.yaml` cria a API Django, o frontend web Expo e uma base de dados PostgreSQL.
No Render, crie um Blueprint a partir deste repositório. Antes de iniciar o deploy da API, configure
nela estas variáveis com os dados do bucket S3-compatible do Backblaze B2:

- `AWS_ACCESS_KEY_ID` e `AWS_SECRET_ACCESS_KEY`: credenciais de uma Application Key com acesso
  de leitura e escrita apenas ao bucket.
- `AWS_STORAGE_BUCKET_NAME`: nome do bucket.
- `AWS_S3_ENDPOINT_URL`: endpoint S3 da região do bucket, por exemplo
  `https://s3.us-west-004.backblazeb2.com`.
- `AWS_S3_REGION_NAME`: identificador da região, por exemplo `us-west-004`.

Use um bucket privado: o Django gera URLs assinadas para imagens, com validade limitada. O domínio
Render definido no Blueprint é `find-me-ao-web.onrender.com`; se o Render atribuir outro domínio ou
usar um domínio personalizado, atualize `CORS_ALLOWED_ORIGINS` na API e `EXPO_PUBLIC_API_URL` no
frontend.

**Limites do plano gratuito:** a API pode suspender-se quando inativa e demorar a responder ao
primeiro pedido; a base de dados PostgreSQL gratuita do Render expira após 30 dias. Faça upgrade
ou configure uma base de dados persistente antes de usar o serviço com dados reais.
# Find-me
