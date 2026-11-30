# Deploy SAMANVAYA

Do not commit `.env`. The owner creates the host account and pastes secrets there. This repository does not deploy itself.

## What the owner provides

| Value | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Postgres 15+. Compose sets this to the `db` service. On Render/Fly, use the host's connection string. |
| `AUTH_SECRET` | Yes | At least 32 random characters. |
| `TEACHER_INVITE_CODE` | For teacher self-signup | Leave empty to refuse open teacher registration. |
| `LEARNER_OPEN_REGISTRATION` | No | `false` in production so teachers create learner accounts. |
| `AI_API_KEY`, `AI_BASE_URL`, `AI_CHAT_MODEL`, `AI_EMBEDDING_MODEL`, `AI_TIMEOUT_MS` | No | Empty key keeps live inference off. |
| `AI_LEARNER_INSIGHTS_ENABLED` | No | Also needs a parent consent record before learner-data model calls. |
| `AI_AGENTS_ENABLED` | No | Defaults on for rule-based drafts. |
| `CV_ENABLED`, `CV_MODEL_BASE_URL` | No | Leave off until camera consent and model files exist. |
| Public URL | Yes, from the host | Example `https://samanvaya.example.org`. Put it in the Flutter app as `API_BASE_URL`. |

## Docker Compose (a VM you control)

Needs Docker and a copy of `.env` with `AUTH_SECRET` set. `DATABASE_URL` inside Compose points at the Postgres container, which uses the `pgvector/pgvector:pg16` image.

```bash
cp .env.example .env
# edit AUTH_SECRET and TEACHER_INVITE_CODE
docker compose up --build
```

Open `http://localhost:3000`. The app container waits for Postgres, runs `npx prisma db migrate`, then runs `scripts/enable-pgvector.sql`. If the extension cannot be created, that script logs a notice and lexical search keeps working.

Health: `GET /api/health`.

The image build runs `npm run vision:models`, which downloads the official MediaPipe pose and gesture models into `public/models` and copies the wasm runtime to `public/mediapipe/wasm`. Those files are served by the app. The learner's camera frames are not uploaded. Set `CV_ENABLED=true` only when a parent has a way to grant camera consent. Leave it false and the buttons remain the way to take part.

## Render

1. Create a Render account and connect this GitHub repository.
2. Use the Blueprint in `render.yaml`, or create a Web Service with the Dockerfile and a Postgres 16 database.
3. Set `AUTH_SECRET` if it was not generated, plus `TEACHER_INVITE_CODE`.
4. Render's managed Postgres often does **not** include pgvector. The guarded SQL notices and continues. Retrieval stays on JSON embeddings.
5. Deploy. The public URL is on the service page.

## Railway

1. Create a Railway account and a new project from this repo.
2. Add a Postgres plugin. If you can choose an image, use `pgvector/pgvector:pg16`. Otherwise lexical search remains the path that works.
3. Set `DATABASE_URL` from the plugin and set `AUTH_SECRET`.
4. Set the start command to the image default (`/entrypoint.sh`). Railway builds the Dockerfile.

## Fly.io

1. Install `flyctl` and run `fly auth login` with the owner's account.
2. Create Postgres: `fly postgres create` (pgvector may be absent) or run `docker compose` on a Fly Machine.
3. `fly launch --no-deploy` using `fly.toml`, set secrets:

```bash
fly secrets set AUTH_SECRET=... DATABASE_URL=... TEACHER_INVITE_CODE=...
fly deploy
```

`fly.toml` does not contain secrets.

## After the URL exists

- Create the first teacher with the invite code at `/teacher/login`.
- That teacher creates learner accounts.
- Parents register and accept the learner link, then set consent.
- Point the Flutter app's `--dart-define=API_BASE_URL=https://your-host` at the same origin.

## Migrations

Only apply forward migrations. Do not drop the database.

```bash
npx prisma db migrate
psql "$DATABASE_URL" -f scripts/enable-pgvector.sql
```

The second command is optional and safe to re-run. `scripts/disable-pgvector.sql` reverses the extension objects only.
