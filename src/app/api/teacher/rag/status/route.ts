import { NextResponse } from 'next/server';
import { requireRole, rows } from '@/lib/server/roles';
import { db } from '@/prisma/db';
import { providerStatus } from '@/lib/ai/orchestrator';

export async function GET() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  try {
    const documents = await rows(db.sql.public.RagDocument.select('id', 'title', 'category', 'version', 'status', 'access', 'updatedAt').build());
    const chunks = await rows(db.sql.public.RagChunk.select('id', 'pipeline', 'embedding', 'createdAt').build());
    const byPipeline: Record<string, { chunks: number; embedded: number }> = {};
    for (const chunk of chunks) {
      const pipeline = String(chunk.pipeline);
      byPipeline[pipeline] ??= { chunks: 0, embedded: 0 };
      byPipeline[pipeline].chunks += 1;
      if (chunk.embedding) byPipeline[pipeline].embedded += 1;
    }
    return NextResponse.json({
      documents: documents.length,
      pipelines: byPipeline,
      provider: providerStatus(),
      note: 'Without an embedding key, retrieval stays lexical and still cites stored sources. Learner progress retrieval is limited to records the caller is allowed to see.',
    });
  } catch {
    return NextResponse.json({ error: 'Unable to read the knowledge index.' }, { status: 503 });
  }
}
