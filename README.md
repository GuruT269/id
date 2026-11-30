# SAMANVAYA — NCET learning orbit

SAMANVAYA is the Nagarjuna College of Engineering and Technology learning platform for learners, teachers, and parents. It is a Next.js app on PostgreSQL with the Prisma 8 contract in `src/prisma/contract.prisma`.

The learner orbit, teacher studio, and family studio are separate interfaces on one database, one identity model, and one learning record.

## Install

```bash
npm ci
cp .env.example .env
```

Set `DATABASE_URL`, a long random `AUTH_SECRET`, and `TEACHER_INVITE_CODE`. Leave `AI_API_KEY` empty until a provider is available. Live model calls stay off, and the rest of the app keeps working.

## Database

Apply the existing history, including the additive platform migration. Do not reset the database.

```bash
npx prisma db migrate --db "$DATABASE_URL"
```

Optional local demo accounts (password comes from `DEMO_PASSWORD`, at least 12 characters):

```bash
npm run seed
```

## Develop

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- Learner: `/learner/auth`
- Teacher: `/teacher/login`
- Parent: `/parent/login`

## Production

```bash
npm run build
npm start
```

Set `NODE_ENV=production` so the session cookie is marked Secure. Put PostgreSQL 15+ behind `DATABASE_URL`. Run `npx prisma db migrate` before starting the server.

## Test

```bash
npm test
npm run lint
npm run typecheck
```

Unit tests cover activity specs, recommendations, consent revocation, wellbeing safety, retrieval checks, rate limiting, and the PDF header. They do not need a database or an AI key.

## AI and retrieval

Without `AI_API_KEY`, recommendations and answers are local drafts from saved records and approved text. Learner-data model calls also need `AI_LEARNER_INSIGHTS_ENABLED=true` and a parent consent record for `ai_progress_analysis`.

Embeddings are stored as JSON in PostgreSQL. pgvector is available as an optional extension and is not enabled in this migration.

## Design

See `docs/DESIGN_SYSTEM.md`. Progress against the full product spec is in `docs/IMPLEMENTATION_STATUS.md`.
