'use client';

import { useEffect, useRef, useState } from 'react';

const manual = ['open palm', 'point', 'thumbs up', 'wave'];

type VisionModule = {
  FilesetResolver: { forVisionTasks: (base: string) => Promise<unknown> };
  GestureRecognizer: { createFromOptions: (vision: unknown, options: unknown) => Promise<{ recognizeForVideo: (video: HTMLVideoElement, time: number) => { gestures?: Array<Array<{ categoryName?: string; score?: number }>> }; close: () => void }> };
};

export function GestureStudio() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [message, setMessage] = useState('Camera gestures need parent consent. Buttons always work.');
  const [events, setEvents] = useState<Array<Record<string, unknown>>>([]);
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    void fetch('/api/learner/gestures', { cache: 'no-store' }).then(async (response) => {
      if (response.ok) setEvents((await response.json()).events ?? []);
    }).catch(() => undefined);
    return () => stopCamera();
  }, []);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
  }

  async function save(gesture: string, source: 'manual' | 'automated' | 'observer', confidence?: number) {
    const response = await fetch('/api/learner/gestures', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gesture, source, confidence, approximate: true }) });
    const payload = await response.json();
    if (!response.ok) { setMessage(payload.error || 'Could not save.'); return; }
    setMessage(source === 'automated' ? 'Approximate camera reading saved. It is not a measurement.' : 'Your chosen sign was saved.');
    setEvents((current) => [{ id: payload.id, gesture, source, confidence, createdAt: new Date().toISOString() }, ...current]);
  }

  async function startCamera() {
    setMessage('Checking consent and camera…');
    const probe = await fetch('/api/learner/gestures', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gesture: 'camera-check', source: 'automated', approximate: true, confidence: 0 }) });
    if (probe.status === 403) { setConsent(false); setMessage('Camera stays off until a parent grants camera consent. Use the buttons instead.'); return; }
    if (!probe.ok) { setMessage('Camera check failed. Buttons still work.'); return; }
    setConsent(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setCameraOn(true);
      setMessage('Camera is on. Nothing is recorded or uploaded. This reading is approximate.');
      void runRecognizer();
    } catch {
      setMessage('The camera could not start. Use a button instead.');
      stopCamera();
    }
  }

  async function runRecognizer() {
    try {
      const vision = await import('@mediapipe/tasks-vision') as VisionModule;
      const files = await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm');
      const recognizer = await vision.GestureRecognizer.createFromOptions(files, {
        baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task', delegate: 'CPU' },
        runningMode: 'VIDEO',
        numHands: 1,
        minHandDetectionConfidence: 0.8,
        minTrackingConfidence: 0.8,
      });
      const started = performance.now();
      const tick = () => {
        if (!videoRef.current || !streamRef.current) { recognizer.close(); return; }
        const result = recognizer.recognizeForVideo(videoRef.current, performance.now());
        const guess = result.gestures?.[0]?.[0];
        if (guess?.categoryName && (guess.score ?? 0) >= 0.8 && performance.now() - started > 1200) {
          void save(guess.categoryName, 'automated', guess.score);
          recognizer.close();
          stopCamera();
          return;
        }
        if (performance.now() - started > 8000) {
          setMessage('No confident hand sign. This is approximate — choose a button instead.');
          recognizer.close();
          stopCamera();
          return;
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } catch {
      setMessage('MediaPipe is not available in this browser session. Use the buttons. No video was stored.');
    }
  }

  return (
    <section className="home-grid">
      <div>
        <h1>Hands and movement</h1>
        <p>Optional and consented. There is no facial recognition. Raw video is not stored or sent.</p>
        <p className="warn">Pose and gesture readings are approximate. A missed sign is not a skill score.</p>
        {cameraOn ? <p className="camera-live" role="status"><i /> Camera on</p> : <p>Camera off</p>}
        <video ref={videoRef} className="video-frame" muted playsInline aria-label="Local camera preview" />
        <div className="choice-grid">
          <button className="primary" type="button" onClick={() => void startCamera()}>Use camera</button>
          <button type="button" onClick={stopCamera}>Shut camera off</button>
        </div>
        <p>{message} {consent ? '' : ''}</p>
      </div>
      <div>
        <h2>Always-available signs</h2>
        <div className="choice-grid">
          {manual.map((gesture) => <button key={gesture} className="choice" type="button" onClick={() => void save(gesture, 'manual')}>{gesture}</button>)}
        </div>
        <h2>Saved events</h2>
        <ul>{events.slice(0, 8).map((event) => <li key={String(event.id)}>{String(event.gesture)} · {String(event.source)}{event.source === 'automated' ? ' · approximate' : ''}</li>)}</ul>
      </div>
    </section>
  );
}
