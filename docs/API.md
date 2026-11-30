# HTTP API for the mobile app

The web app uses an HTTP-only cookie. The Flutter app sends `X-Samanvaya-Client: flutter` on login and then `Authorization: Bearer <sessionToken>` on later calls. The token is the same signed session as the cookie. It is not returned to browser logins.

## Auth

`POST /api/auth/login`

```json
{ "email": "learner@school.test", "password": "at-least-12-when-registering" }
```

Header `X-Samanvaya-Client: flutter` adds `sessionToken` to the JSON body.

`POST /api/auth/register` creates an account. Teachers need `invitationCode`. Learners are refused when `LEARNER_OPEN_REGISTRATION=false`.

`GET /api/auth/me` with the bearer token or cookie.

`POST /api/auth/logout` clears the cookie. The mobile app should also delete its stored token.

## Public catalog

`GET /api/catalog?locale=en|kn` returns worlds and activities. Correct answers are included because the web activities already ship them to the browser. This is practice content, not a secret exam.

## Learner

All of these need a learner session.

- `GET/PUT /api/learner/profile`
- `GET/POST /api/learner/sessions` and `PUT /api/learner/sessions/:id`
- `GET /api/learner/assignments`
- `GET /api/learner/gamification`
- `GET/POST /api/learner/wellbeing`
- `GET/POST /api/learner/gestures` (camera source is rejected without consent and `CV_ENABLED`)

## Teacher and parent

Same routes as the web desk: `/api/teacher/dashboard`, `/api/teacher/learners`, `/api/teacher/assignments`, `/api/parent/dashboard`, `/api/parent/consent`, `/api/parent/home`. A bearer token for that role is required. Parents only receive linked learners, and AI drafts stay hidden until a teacher marks them approved.

## Health

`GET /api/health` returns `{ "ok": true }` with no authentication.
