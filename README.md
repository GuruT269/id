# SAMANVAYA — NCET Adaptive Learning Platform

SAMANVAYA is an accessible learning platform with three role-specific experiences: learner, teacher and parent. It uses Next.js, PostgreSQL and the existing Prisma 8 contract workflow.

## Local setup

1. Copy `.env.example` to `.env` and configure `DATABASE_URL` and a random `AUTH_SECRET`.
2. Apply the existing migration history, including the new additive migration:

   ```bash
   npx prisma db migrate
   ```

3. Run the application with `npm run dev` and open [http://localhost:3000](http://localhost:3000).

Learners can register at `/learner/auth`. Parents can register at `/parent/login`. Teacher registration at `/teacher/login` requires `TEACHER_INVITE_CODE`; an administrator must provide that code. Teachers can link learner and parent accounts from the teacher dashboard. Parents only see teacher-approved progress for linked learners.

## RAG and AI configuration

The three retrieval paths are separate: approved learning content, authorized learner progress, and teacher/parent support. Teachers can index approved activity guidance from the AI assistant. Resource chunks and metadata are stored in PostgreSQL.

Without AI provider credentials, retrieval uses local lexical ranking and returns grounded source excerpts. To enable semantic embeddings and generated answers, configure `AI_API_KEY`, `AI_BASE_URL`, `AI_EMBEDDING_MODEL` and `AI_CHAT_MODEL` in `.env`. Learner progress analysis stays a local evidence summary by default. To enable model analysis of learner activity records, set `AI_LEARNER_INSIGHTS_ENABLED=true`; a parent must also separately opt into that processing for the linked learner. Progress drafts are visible to teachers for review and appear to parents only after an assigned teacher approves them.

## Learner activities and tracking

The learner app includes ten measurable activities. Each records activity version, objective, responses, correctness, hints, assistance level, completion, duration and an explainable rule-based next step. Stored activity sessions drive learner, teacher and parent summaries. Response time is recorded for session context and is not used as a measure of ability.

## Main routes

- Learner: `/learner`, `/learner/activities`, `/learner/progress`, `/learner/rewards`
- Teacher: `/teacher/dashboard`, `/teacher/learners`, `/teacher/assignments`, `/teacher/analytics`, `/teacher/ai-assistant`
- Parent: `/parent/dashboard`, `/parent/learners`, `/parent/activities`, `/parent/progress`, `/parent/reports`

Exports are authorization-checked CSV files. Browser printing can save dashboards as PDF.
