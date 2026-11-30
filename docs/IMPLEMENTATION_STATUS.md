# Implementation status

Kindred Sky is the new presentation. Existing session, assignment, consent and RAG behaviour is reused.

| Feature | Status |
| --- | --- |
| Phase 1 audit | Implemented and tested (see `docs/AUDIT.md`) |
| Auth cookies, roles, teacher invite, learner/parent registration | Implemented and tested (validation and rate-limit unit tests; live DB login not exercised here) |
| Rate limiting on login/register | Implemented and tested |
| Audit, notification and sync tables | Implemented not fully tested (additive migration; writes are best-effort) |
| Curriculum, roadmap, studio template, session plan, home note, report record, recommendation decision | Implemented not fully tested (APIs + migration; need a migrated database) |
| Learner pocket-orbit UI (planets, rocket onboarding, celebrations, mute, EN/KN) | Implemented not fully tested. Replaced the earlier night-sky layout. Browser screenshots are from this pass. |
| Activity engine: choice, story, scenario, sequence, draw, rhythm, build, explore, shop | Implemented not fully tested |
| Assistance categories stored on the session, observer-reported kept in metadata | Implemented not fully tested |
| Wellbeing world: optional breath visuals, seated/standing, stop, no breath-hold copy, voluntary save | Implemented not fully tested |
| Teacher desk: overview, learners, create account, assign, outcomes, recommendations, analytics, copilot, knowledge, agents, planner, messages, reports | Implemented not fully tested |
| Parent desk: approved view, home notes, consent grant/revoke including camera and AI | Implemented not fully tested |
| AI orchestrator, 13 agent ids, injection guard, rule-based drafts labelled when no key | Implemented and tested (unit). Live model calls await `AI_API_KEY` |
| Learner-data model analysis | Awaiting API credentials and consent (`AI_LEARNER_INSIGHTS_ENABLED` plus consent) |
| RAG three pipelines, lexical fallback, citations, audience filter | Implemented and tested (unit scoring, isolation, audience). Index population awaits database content |
| RAG monitoring page | Implemented not fully tested |
| pgvector | Implemented not fully tested. `scripts/enable-pgvector.sql` is guarded and runs from the Docker entrypoint. Retrieval still uses JSON cosine when the extension or column is absent. |
| Camera / MediaPipe live recognition | Implemented not fully tested on a physical camera. On-device PoseLandmarker and GestureRecognizer load `/models` and `/mediapipe/wasm` when `CV_ENABLED` and camera consent are both true. Skeleton overlay skips face points. Pose match is approximate. Denied camera falls back to buttons. Model download is `npm run vision:models` and the Docker build. No video is stored or uploaded. A production page with a synthetic camera loaded both task models (TensorFlow Lite delegates started) and played a 640×480 local stream. The synthetic picture has no person, so no pose match was claimed. A physical camera was not used. |
| PDF and CSV reports | Implemented not fully tested (PDF builder unit-tested; download needs a linked learner) |
| Notifications UI | Implemented not fully tested |
| Browser workflows A–F against a live database | Implemented not fully tested. A local Postgres received the migrations. API checks covered register, teacher-created learner, link, assign, saved attempt, rule-based recommendation, wellbeing save, manual gesture, blocked camera event, blocked prompt injection, parent consent, parent dashboard and PDF. Production `next build` succeeded. Screenshots of the learner sky, teacher desk and parent desk were taken against that server. Every form on every screen was not clicked. |
| Kannada activity text | Implemented and tested for picture match (answer stays inside the choices). Titles and instructions exist for the main activities. Some longer stories stay English. |
| Docker image, Compose with pgvector Postgres, Render and Fly config | Implemented not fully tested until `docker build` is run in this environment. |
| Flutter Android client | Implemented not fully tested here if the Flutter SDK could not be installed. Native splash, login, planets, one choice activity and staff counts. No WebView. See `mobile/README.md`. |
| Production docs and `.env.example` | Implemented |

## Follow-up order

1. Apply `migrations/app/20261130T0235_add_platform_records` with `npx prisma db migrate` on a copy of the database. Do not reset it.
2. Seed a teacher, learner and parent and walk workflows A–F in the browser.
3. If Postgres has `pgvector`, plan a further additive migration for vector columns. Keep the lexical path.
4. Install the vision model files and turn on `CV_ENABLED` only with consent. Do not send frames off device.
5. Finish Kannada for the longer story and experiment prompts that still fall back to English.
6. Point AI env vars at the college provider and re-check that learner insights stay draft until a teacher approves them.
