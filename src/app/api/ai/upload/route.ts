import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/server/roles';
import { cleanUploadedText } from '@/lib/platform/guard';
import { indexUploadedDocument } from '@/lib/server/rag';
import { writeAudit } from '@/lib/server/records';

const schema = z.object({
  title: z.string().trim().min(3).max(140),
  category: z.string().trim().min(2).max(80),
  objective: z.string().trim().min(3).max(240),
  content: z.string().trim().min(20).max(200_000),
  pipeline: z.enum(['LEARNING_CONTENT', 'SUPPORT']),
  audience: z.enum(['TEACHER', 'PARENT', 'BOTH']).default('BOTH'),
  version: z.string().trim().min(1).max(24).default('1'),
  publish: z.boolean().default(false),
});

export async function POST(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Add a title, objective, and plain text. Files that contain scripts are not accepted.' }, { status: 400 });
  const content = cleanUploadedText(parsed.data.content);
  if (content.length < 20) return NextResponse.json({ error: 'The cleaned text was too short to index.' }, { status: 400 });
  try {
    const result = await indexUploadedDocument({ ...parsed.data, content, source: 'Teacher upload' });
    await writeAudit({ actorId: auth.userId, action: 'rag.upload', entityType: 'RagDocument', entityId: result.id, detail: { status: result.status, pipeline: parsed.data.pipeline } });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Upload index error:', error);
    return NextResponse.json({ error: 'The document could not be indexed.' }, { status: 503 });
  }
}
