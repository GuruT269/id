"use client";

import { useEffect, useRef, useState } from "react";
import { approximatePose, bodyConnections, gestureAction, type PoseTarget } from "@/lib/pose-match";

type Status = {
  liveRecognition?: boolean;
  warning?: string | null;
  cameraConsent?: boolean;
};

type Action = "hint" | "yes" | "next";

export function VisionAssist({
  poseTarget,
  onAction,
}: {
  poseTarget?: PoseTarget;
  onAction?: (action: Action) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [live, setLive] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/learner/gestures").then((response) => response.json()).then(setStatus).catch(() => setStatus({ warning: "Camera status could not be loaded." }));
    return () => stopRef.current?.();
  }, []);

  function shutdown(reason?: string) {
    stopRef.current?.();
    stopRef.current = null;
    const video = videoRef.current;
    const stream = video?.srcObject;
    if (stream instanceof MediaStream) stream.getTracks().forEach((track) => track.stop());
    if (video) video.srcObject = null;
    setLive(false);
    if (reason) setNote(reason);
  }

  async function start() {
    setError("");
    if (!status?.liveRecognition) {
      setError(status?.warning || "Camera recognition is off. Use the buttons.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser has no camera API. Use the buttons.");
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
    } catch {
      setError("Camera permission was denied or no camera is available. Buttons still work. Nothing was recorded.");
      return;
    }
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    video.srcObject = stream;
    await video.play();
    setLive(true);
    setNote("Camera on. The picture stays on this device. Stop any time.");
    let cancelled = false;
    let lastTime = 0;
    let lastActionAt = 0;
    stopRef.current = () => { cancelled = true; };
    try {
      const vision = await import("@mediapipe/tasks-vision");
      const files = await vision.FilesetResolver.forVisionTasks("/mediapipe/wasm");
      const pose = await vision.PoseLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: "/models/pose_landmarker_lite.task", delegate: "CPU" },
        runningMode: "VIDEO",
        numPoses: 1,
      });
      const hands = await vision.GestureRecognizer.createFromOptions(files, {
        baseOptions: { modelAssetPath: "/models/gesture_recognizer.task", delegate: "CPU" },
        runningMode: "VIDEO",
        numHands: 1,
      });
      if (cancelled) {
        pose.close();
        hands.close();
        return;
      }
      const loop = () => {
        if (cancelled) return;
        const now = performance.now();
        if (videoRef.current && videoRef.current.readyState >= 2 && now - lastTime > 80) {
          lastTime = now;
          const posed = pose.detectForVideo(videoRef.current, now);
          const gestured = hands.recognizeForVideo(videoRef.current, now);
          const landmarks = posed.landmarks?.[0];
          drawBody(canvas, landmarks);
          if (poseTarget && landmarks) {
            const look = approximatePose(landmarks, poseTarget).label;
            setNote((current) => (current === look ? current : look));
          }
          const top = gestured.gestures?.[0]?.[0];
          const action = top ? gestureAction(top.categoryName, top.score) : null;
          if (action && now - lastActionAt > 1200) {
            lastActionAt = now;
            onAction?.(action);
          }
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      const previous = stopRef.current;
      stopRef.current = () => {
        previous?.();
        pose.close();
        hands.close();
      };
    } catch (err) {
      shutdown();
      setError(err instanceof Error ? `${err.message} Use the buttons. No video was kept.` : "The on-device model did not start. Use the buttons.");
    }
  }

  return (
    <div className="vision-assist">
      <div className="ks-row">
        {!live ? <button className="ks-button" type="button" onClick={() => void start()}>Camera look</button> : <span className="camera-live">Camera on</span>}
        <button className="ks-button" type="button" onClick={() => shutdown("Camera off. Nothing was saved or sent.")}>Stop camera</button>
      </div>
      <div className="vision-stage" hidden={!live}>
        <video ref={videoRef} playsInline muted />
        <canvas ref={canvasRef} width={640} height={480} />
      </div>
      {note && <p role="status">{note}</p>}
      {error && <p role="alert">{error}</p>}
      {status && !status.liveRecognition && <p>{status.warning || "Camera recognition stays off until a parent allows the camera and CV_ENABLED is true."}</p>}
    </div>
  );
}

function drawBody(canvas: HTMLCanvasElement, landmarks: Array<{ x: number; y: number }> | undefined) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!landmarks) return;
  ctx.strokeStyle = "#ffe66d";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (const [from, to] of bodyConnections) {
    const a = landmarks[from];
    const b = landmarks[to];
    if (!a || !b || from < 11 || to < 11) continue;
    ctx.beginPath();
    ctx.moveTo(a.x * canvas.width, a.y * canvas.height);
    ctx.lineTo(b.x * canvas.width, b.y * canvas.height);
    ctx.stroke();
  }
}
