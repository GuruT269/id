# Deploy

SAMANVAYA runs as a Next.js server with PostgreSQL.

## Requirements

- Node.js 22
- PostgreSQL 15 or newer
- `AUTH_SECRET` of at least 32 random characters
- `DATABASE_URL`
- `TEACHER_INVITE_CODE` if teachers self-register

## Database

Migrations are forward-only and additive. Do not drop the database or delete `migrations/`.

```bash
npx prisma db migrate
```

The latest migration adds curriculum, roadmap, studio, recommendation, notification, audit, sync, gesture, session plan, home observation and report tables. Existing user, session, assignment, consent and RAG tables stay.

## Process

```bash
npm ci
npm run typecheck
npm test
npm run build
npm start
```

Set `LEARNER_OPEN_REGISTRATION=false` when teachers should be the only people creating learner accounts.

Leave `AI_API_KEY` empty to keep live inference off. Rule-based drafts still run and are labelled. Set `AI_LEARNER_INSIGHTS_ENABLED=true` only together with a parent consent process.

Leave `CV_ENABLED=false` until model files and camera consent are in place.

## Cookies

The session cookie is HTTP-only, `SameSite=Lax`, and `Secure` when `NODE_ENV=production`. Sessions expire after 7 days.
