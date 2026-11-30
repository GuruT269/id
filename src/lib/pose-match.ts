export type Landmark = { x: number; y: number; visibility?: number };
export type PoseTarget = 'sit' | 'reach' | 'open' | 'rest';

const MIN_VISIBILITY = 0.6;

function visible(point: Landmark | undefined) {
  return !!point && (point.visibility ?? 0) >= MIN_VISIBILITY;
}

export type PoseLook = { approximate: true; confident: boolean; label: string };

export function approximatePose(landmarks: Landmark[] | undefined, target: PoseTarget): PoseLook {
  const unsure: PoseLook = { approximate: true, confident: false, label: 'Rough look only. The picture is the guide, and you can skip.' };
  if (!landmarks || landmarks.length < 17) return unsure;
  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftWrist = landmarks[15];
  const rightWrist = landmarks[16];
  if (![leftShoulder, rightShoulder, leftWrist, rightWrist].every(visible)) return unsure;
  const shoulderY = (leftShoulder.y + rightShoulder.y) / 2;
  const midX = (leftShoulder.x + rightShoulder.x) / 2;
  const width = Math.max(0.08, Math.abs(rightShoulder.x - leftShoulder.x));
  if (target === 'reach') {
    const raised = leftWrist.y < shoulderY - 0.08 && rightWrist.y < shoulderY - 0.08;
    return { approximate: true, confident: raised, label: raised ? 'Arms look raised. This is only a rough match.' : unsure.label };
  }
  if (target === 'open') {
    const wide = leftWrist.x < leftShoulder.x - width * 0.25 && rightWrist.x > rightShoulder.x + width * 0.25;
    return { approximate: true, confident: wide, label: wide ? 'Arms look open. This is only a rough match.' : unsure.label };
  }
  const lowered = leftWrist.y > shoulderY + 0.05 && rightWrist.y > shoulderY + 0.05;
  const near = Math.abs(leftWrist.x - midX) < width * 1.5 && Math.abs(rightWrist.x - midX) < width * 1.5;
  return { approximate: true, confident: lowered && near, label: lowered ? 'Hands look lower. This is only a rough match.' : unsure.label };
}

export function gestureAction(name: string, score: number): 'hint' | 'yes' | 'next' | null {
  if (score < 0.7) return null;
  if (name === 'Pointing_Up') return 'hint';
  if (name === 'Thumb_Up') return 'yes';
  if (name === 'Open_Palm') return 'next';
  return null;
}

export const bodyConnections: Array<[number, number]> = [
  [11, 13], [13, 15], [12, 14], [14, 16], [11, 12], [11, 23], [12, 24], [23, 24],
];
