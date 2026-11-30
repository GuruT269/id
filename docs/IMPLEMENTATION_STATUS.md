# SAMANVAYA implementation status

This file is the handoff checklist. Status labels are honest: a screen existing is not the same as a tested workflow.

## Phase checklist

- [x] Phase 1 — Audit of the existing NCET repo (Prisma 8, PostgreSQL, three roles, activities, RAG, consent)
- [x] Phase 2 — Auth hardening (rate limit, audit, httpOnly session already present) and additive migration
- [x] Phase 3 — New learner orbit: onboarding, home, worlds, roadmap, playable activities
- [x] Phase 4 — New teacher studio sections backed by existing APIs plus new records
- [x] Phase 5 — New parent studio with consent and approved records only
- [x] Phase 6 — Wellbeing orbit with stop, seated default, no breath holds
- [x] Phase 7 — Agent orchestrator for 13 agents, local when no API key
- [x] Phase 8 — RAG pipelines kept, upload, eval checks, jsonb vectors (pgvector evaluated, not enabled)
- [x] Phase 9 — Optional camera gestures with manual fallback; MediaPipe loaded only in the browser
- [x] Phase 10 — Notifications, sync events, CSV and PDF reports
- [x] Phase 11 — Browser checks for landing, learner sign-in, activity, wellbeing stop, teacher studio, and parent studio. Camera model download was not exercised.
- [x] Phase 12 — `.env.example`, migration, README commands, this checklist

## Feature table

| Feature | Status |
| --- | --- |
| Learner, teacher, and parent sign-in | Implemented and tested in unit tests for validation limits; browser sign-in depends on a migrated database |
| Learner onboarding and presentation profiles | Implemented not fully tested in the browser |
| Seven worlds and playable activity templates | Implemented not fully tested in the browser |
| Attempt, hint, and assistance persistence | Implemented on existing session APIs; not fully tested in the browser |
| Roadmap with teacher-controlled progression | Implemented not fully tested |
| Wellbeing, stop, seated/standing | Implemented and unit-tested for safety rules; browser flow not fully tested |
| Teacher action centre, assign, review, reports | Implemented not fully tested in the browser |
| AI recommendations and 13 agents | Implemented as local drafts; live model awaiting API credentials |
| RAG retrieval, citations, eval page | Implemented and unit-tested for relevance, isolation, version, injection |
| pgvector | Evaluated: extension package exists for PostgreSQL 16, not installed; embeddings stay jsonb |
| Camera gestures | Architecture implemented; live MediaPipe model awaiting camera permission and network to model files. Manual signs work without that |
| Parent consent revocation | Implemented and unit-tested for latest-record logic |
| Notifications and sync events | Implemented not fully tested |
| PDF and CSV reports | PDF header unit-tested; CSV route preserved |
| Kannada chrome | Implemented; activity prompts remain English when a Kannada string is not authored |
| Ranking-free analytics | Implemented not fully tested |

## Next run

1. Browser-test learner play, teacher recommendation approval, parent consent revoke, RAG eval page, manual gesture, and wellbeing stop.
2. Add Kannada strings for activity prompts.
3. Install pgvector only if the corpus outgrows in-process cosine.
4. Connect a real AI key in `.env` and re-check that learner-data calls still refuse without consent.
