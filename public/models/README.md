# On-device vision models

These files are not stored in git. `npm run vision:models` downloads the official MediaPipe pose and gesture task files and copies the matching wasm runtime into `public/mediapipe/wasm`.

The Docker image runs that script during build, so the files are present when the container starts. Nothing is fetched from the learner's camera to a server. The browser loads `/models/*.task` and `/mediapipe/wasm` from this app only.
