# Implementation status

Kindred Sky is the new presentation. Existing session, assignment, consent and RAG behaviour is reused.

| Feature | Status |
| --- | --- |
| Phase 1 audit | Implemented and tested (see `docs/AUDIT.md`) |
| Auth cookies, roles, teacher invite, learner/parent registration | Implemented and tested (validation and rate-limit unit tests; live DB login not exercised here) |
| Rate limiting on login/register | Implemented and tested |
| Audit, notification and sync tables | Implemented not fully tested (additive migration; writes are best-effort) |
| Curriculum, roadmap, studio template, session plan, home note, report record, recommendation decision | Implemented not fully tested (APIs + migration; need a migrated database) |
| Learner Kindred Sky home, seven worlds, journey, playable activities, settings, EN/KN chrome | Implemented not fully tested (UI and catalog tests; persistence needs Postgres) |
| Activity engine: choice, story, scenario, sequence, draw, rhythm, build, explore, shop | Implemented not fully tested |
| Assistance categories stored on the session, observer-reported kept in metadata | Implemented not fully tested |
| Wellbeing world: optional breath visuals, seated/standing, stop, no breath-hold copy, voluntary save | Implemented not fully tested |
| Teacher desk: overview, learners, create account, assign, outcomes, recommendations, analytics, copilot, knowledge, agents, planner, messages, reports | Implemented not fully tested |
| Parent desk: approved view, home notes, consent grant/revoke including camera and AI | Implemented not fully tested |
| AI orchestrator, 13 agent ids, injection guard, rule-based drafts labelled when no key | Implemented and tested (unit). Live model calls await `AI_API_KEY` |
| Learner-data model analysis | Awaiting API credentials and consent (`AI_LEARNER_INSIGHTS_ENABLED` plus consent) |
| RAG three pipelines, lexical fallback, citations, audience filter | Implemented and tested (unit scoring, isolation, audience). Index population awaits database content |
| RAG monitoring page | Implemented not fully tested |
| pgvector | Not implemented (jsonb embeddings kept; see audit) |
| Camera / MediaPipe live recognition | Awaiting API credentials is the wrong label: awaiting `CV_ENABLED`, `CV_MODEL_BASE_URL`, and camera consent. Manual gesture notes are implemented. No video is stored |
| PDF and CSV reports | Implemented not fully tested (PDF builder unit-tested; download needs a linked learner) |
| Notifications UI | Implemented not fully tested |
| Browser workflows A–F against a live database | Implemented not fully tested. A local Postgres received the migrations. API checks covered register, teacher-created learner, link, assign, saved attempt, rule-based recommendation, wellbeing save, manual gesture, blocked camera event, blocked prompt injection, parent consent, parent dashboard and PDF. Production `next build` succeeded. Screenshots of the learner sky, teacher desk and parent desk were taken against that server. Every form on every screen was not clicked. |
| Production docs and `.env.example` | Implemented |

## Follow-up order

1. Apply `migrations/app/20261130T0235_add_platform_records` with `npx prisma db migrate` on a copy of the database. Do not reset it.
2. Seed a teacher, learner and parent and walk workflows A–F in the browser.
3. If Postgres has `pgvector`, plan a further additive migration for vector columns. Keep the lexical path.
4. Install the vision model files and turn on `CV_ENABLED` only with consent. Do not send frames off device.
5. Translate activity prompts into Kannada. Chrome strings already have Kannada keys.
6. Point AI env vars at the college provider and re-check that learner insights stay draft until a teacher approves them.
