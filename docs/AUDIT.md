# Phase 1 audit — SAMANVAYA NCET

Audited repository: `GuruT269/id`, package name `samanvaya-ncet`. This is the SAMANVAYA project. Work continued in this repository only.

## What was already here

- Next.js 16.4.6 App Router with Cache Components (`cacheComponents`, `src/proxy.ts` instead of middleware).
- PostgreSQL via Prisma ORM 8 (`src/prisma/contract.prisma`), not Prisma 5 `schema.prisma`. Three existing migrations under `migrations/app`. No test suite. No `.env` or `.env.example` in the tree.
- Identity: email and bcrypt passwords, HTTP-only JWT cookie `samanvaya_session` (7 days, `sameSite=lax`, `secure` in production), roles `LEARNER`, `TEACHER`, `PARENT`. Teacher registration requires `TEACHER_INVITE_CODE`.
- Data already modelled: users and profiles, teacher/parent links, consent records, activity attempts, assignments, teacher observations, learning sessions, gamification, mind-body sessions, RAG documents and chunks (JSON embeddings, not pgvector), AI insight drafts.
- Working API surface for auth, learner sessions/profile/progress, teacher dashboard/assignments/observations/insight review, parent dashboard and consent, CSV export, and a grounded ask/ingest flow.
- Activity catalog and a rule-based next-step function (`decideNextActivity`) that does not treat time as ability.
- RAG: three pipelines in code (learning content, authorized learner progress, support). Lexical ranking always works. Embeddings and chat run only when `AI_API_KEY` is set. Learner model analysis also needs `AI_LEARNER_INSIGHTS_ENABLED` and consent purpose `ai_progress_analysis`.

## What was incomplete

- No rate limit, no audit log, no notifications, no first-class roadmap, curriculum, session plan, gesture event, home observation, report record, or recommendation decision tables.
- Parent consent covered progress sharing and AI analysis only. Camera consent did not exist.
- Assignment statuses were a short set. Recommendation review was approve/reject only.
- AI was one ask route, not a 13-agent orchestrator. No prompt-injection gate. No eval tests.
- Computer vision was not implemented. Wellbeing was a small breathing widget, not a managed world.
- There were no automated tests. UI existence was ahead of a proven end-to-end database in this environment (no Postgres was installed, no `.env`).

## What was replaced

The previous learner, teacher and parent screens were a light card-and-sidebar interface. The owner asked for that presentation to be discarded. Routes and APIs were kept. The screens, global stylesheet and unused visual components were replaced with the Kindred Sky system. Backend contracts for sessions, assignments, consent and RAG were reused.

## Database note

`pgvector` is not enabled in the contract. Embeddings stay in `jsonb` beside a lexical ranker, which works without an extension and without an API key. A later migration can add `pgvector` only if a deployment actually has the extension. This change does not drop or rewrite existing tables.
