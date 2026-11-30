import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { requireLearner } from '@/lib/require-learner';
import { rows } from '@/lib/server/roles';
import { cameraAllowed } from '@/lib/consent';
import { assistanceCategories } from '@/lib/activity-spec';

const schema = z.object({
  kind: z.enum(['hand', 'pose', 'object', 'manual']),
  label: z.string().trim().min(1).max(80),
  confidence: z.number().min(0).max(1).optional(),
  assistanceCategory: z.enum(assistanceCategories).default('unknown'),
  source: z.enum(['manual', 'camera']).default('manual'),
  sessionId: z.string().uuid().optional(),
});

export async function GET() {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;
  const records = await rows(db.sql.public.ConsentRecord.select('id', 'learnerId', 'purpose', 'status', 'recordedAt').where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId)).build()).catch(() => []);
  const consent = cameraAllowed(records.map((row) => ({ purpose: String(row.purpose), status: String(row.status), recordedAt: String(row.recordedAt) })));
  const enabled = process.env.CV_ENABLED === 'true';
  const model = process.env.CV_MODEL_BASE_URL || '';
  return NextResponse.json({
    cameraConsent: consent,
    liveRecognition: enabled && consent && Boolean(model),
    warning: !enabled || !model
      ? 'Live gesture and pose recognition is off until CV_ENABLED and CV_MODEL_BASE_URL are configured. No video is stored or sent.'
      : consent ? null : 'Camera use needs a recorded parent consent. Manual choices still work.',
  });
}

export async function POST(request: Request) {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Gesture details were not valid.' }, { status: 400 });
  if (parsed.data.source === 'camera') {
    const records = await rows(db.sql.public.ConsentRecord.select('id', 'learnerId', 'purpose', 'status', 'recordedAt').where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId)).build());
    const consent = cameraAllowed(records.map((row) => ({ purpose: String(row.purpose), status: String(row.status), recordedAt: String(row.recordedAt) })));
    if (!consent || process.env.CV_ENABLED !== 'true') {
      return NextResponse.json({ error: 'Camera recognition is not consented or not configured. Use a manual choice instead.' }, { status: 403 });
    }
  }
  try {
    await db.transaction(async (tx) => tx.execute(tx.sql.public.GestureEvent.insert([{
      id: randomUUID(),
      learnerId: auth.learnerId,
      sessionId: parsed.data.sessionId ?? null,
      kind: parsed.data.kind,
      label: parsed.data.label,
      confidence: parsed.data.source === 'camera' ? parsed.data.confidence ?? null : null,
      approximate: true,
      assistanceCategory: parsed.data.assistanceCategory,
      source: parsed.data.source,
    }]).build()));
    return NextResponse.json({ saved: true, approximate: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to save the gesture note. Apply the latest migration if this is a new install.' }, { status: 503 });
  }
}
