# SAMANVAYA pocket (Flutter)

Android-first client for the same SAMANVAYA backend.

## What is native

- Splash and rocket pick
- Email login for learner, teacher and parent, using a bearer token
- Learner planet list from `GET /api/catalog`
- A large-button choice activity for worlds that have question items
- Teacher and parent home counts from their dashboard APIs

Drawing, rhythm, drag, wellbeing animations and the full teacher desk stay on the website. This app does not embed a WebView.

## Build

Install Flutter 3.22 or newer, then from `mobile/`:

```bash
flutter create . --project-name samanvaya_pocket --platforms=android
flutter pub get
flutter analyze
flutter test
flutter build apk --dart-define=API_BASE_URL=https://your-public-host
```

The Android emulator reaches a computer's Next server at `http://10.0.2.2:3000`, which is the default `API_BASE_URL`. A physical phone needs the computer's LAN address or the deployed HTTPS URL.

`flutter create` adds the Android project files around these `lib/` sources. Do not delete `lib/main.dart` when it asks to overwrite; keep this file.
