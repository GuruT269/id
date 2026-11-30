import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/server/roles';
import { indexApprovedResources } from '@/lib/server/rag';

export async function POST() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  try {
    const result = await indexApprovedResources();
    return NextResponse.json({ ...result, pipeline: 'LEARNING_CONTENT', embeddingProvider: process.env.AI_API_KEY ? 'configured' : 'local lexical retrieval' });
  } catch (error) {
    console.error('RAG ingestion error:', error);
    return NextResponse.json({ error: 'Resource indexing failed. Confirm that the database migration is applied and the AI provider settings are valid.' }, { status: 503 });
  }
}
