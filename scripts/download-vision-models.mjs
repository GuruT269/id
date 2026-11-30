import { createWriteStream } from 'node:fs';
import { mkdir, copyFile, readdir, stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import path from 'node:path';

const root = process.cwd();
const models = [
  ['pose_landmarker_lite.task', 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'],
  ['gesture_recognizer.task', 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task'],
];

async function download(url, destination) {
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`Could not download ${url} (${response.status}).`);
  await pipeline(Readable.fromWeb(response.body), createWriteStream(destination));
  const info = await stat(destination);
  if (info.size < 100000) throw new Error(`${destination} looks too small to be a model.`);
  console.log(`saved ${destination} (${info.size} bytes)`);
}

const modelDir = path.join(root, 'public', 'models');
const wasmOut = path.join(root, 'public', 'mediapipe', 'wasm');
await mkdir(modelDir, { recursive: true });
await mkdir(wasmOut, { recursive: true });

for (const [name, url] of models) {
  await download(url, path.join(modelDir, name));
}

const wasmIn = path.join(root, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
for (const file of await readdir(wasmIn)) {
  await copyFile(path.join(wasmIn, file), path.join(wasmOut, file));
}
console.log('copied vision wasm into public/mediapipe/wasm');
