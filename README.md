# SAMANVAYA — NCET

SAMANVAYA is the Nagarjuna College of Engineering and Technology learning platform for learners, teachers and families. One database holds identity, consent and practice. Three apps use it:

- `/learner` — Kindred Sky, an animated set of learning worlds
- `/teacher` — Observatory desk
- `/parent` — Family desk

Presentation styles (Early Discovery, Adventure Explorer, Creative Explorer, Independent Explorer) change layout and motion. They are not ability labels.

## Install

```bash
npm ci
cp .env.example .env
```

Edit `.env`. You need `DATABASE_URL` and `AUTH_SECRET`. See `.env.example` for AI and camera flags. Do not commit `.env`.

## Database

```bash
npx prisma db migrate
```

This applies the existing history plus the additive platform migration. Do not reset the database.

## Develop

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Check

```bash
npm run lint
npm run typecheck
npm test
```

## Production

```bash
npm run build
npm start
```

Deployment notes are in [docs/DEPLOY.md](docs/DEPLOY.md). The audit is in [docs/AUDIT.md](docs/AUDIT.md). The feature checklist is in [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md).

## AI and camera

Without `AI_API_KEY`, assistants return rule-based drafts and say that live inference is off. Learner-data model calls also need `AI_LEARNER_INSIGHTS_ENABLED=true` and a granted `ai_progress_analysis` consent. Parents do not see unapproved drafts.

Camera recognition stays off unless `CV_ENABLED=true`, `CV_MODEL_BASE_URL` is set, and a parent has granted `camera` consent. Manual gesture choices work without a camera. Video is not stored or uploaded.

## Design

Kindred Sky uses Fraunces and Outfit, with Noto Sans Kannada. Learner worlds are Echo Constellation, Moon Archive, Orbit Laboratory, Lantern Borough, Pigment Dock, Firefly Circle and Kind Circuit, plus Quiet Harbor for optional wellbeing. Teacher and parent desks use an ink and brass instrument layout. Motion respects reduced-motion, sensory-friendly mode and high contrast.
