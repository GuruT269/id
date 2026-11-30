import { randomUUID } from 'node:crypto';
import { db } from '@/prisma/db';
import { execute, rows } from '@/lib/server/roles';

export type RagPipeline = 'LEARNING_CONTENT' | 'LEARNER_PROGRESS' | 'SUPPORT';
export type RagSource = { id: string; title: string; source: string; content: string; score: number; metadata: Record<string, unknown> };

const approvedResources = [
  {
    title: 'Picture matching: everyday objects', category: 'Language and communication', objective: 'Match a familiar picture to its spoken or written word.', source: 'SAMANVAYA activity library v1',
    content: 'Present one familiar picture and a small set of word choices. Say the instruction in one short sentence and offer a repeat-instruction button. Accept a correct match as the response. If the learner asks for help, use a visual cue first, then a verbal cue or demonstration as needed. Record the response, correctness, assistance and hints. Finish when all four objects have been matched or the learner chooses to stop. Do not interpret completion time as ability.',
  },
  {
    title: 'Counting objects: quantities 1 to 5', category: 'Basic mathematics', objective: 'Count a small group of visible objects and select the matching numeral.', source: 'SAMANVAYA activity library v1',
    content: 'Show between one and five clear objects. Invite the learner to count at their own pace and choose one numeral from a small set. Use a visual cue or model counting when requested. Record each response and assistance level. Success is completing the practice set with support recorded; do not infer an ability level from a single session.',
  },
  {
    title: 'Memory pairs: familiar images', category: 'Memory and recognition', objective: 'Find matching pairs among a small number of familiar images.', source: 'SAMANVAYA activity library v1',
    content: 'Begin with two or three pairs of familiar images. Turn over one or two cards at a time and give a clear matching instruction. Offer a visual cue or reduce the number of pairs if needed. Record matches, attempts, hints and assistance. The activity can be paused or stopped at any time.',
  },
  {
    title: 'Daily routines: ordering steps', category: 'Daily living skills', objective: 'Place familiar routine steps in a meaningful order.', source: 'SAMANVAYA activity library v1',
    content: 'Use three picture cards from a familiar routine such as washing hands. Ask the learner to put the pictures in order. Accept communication through selection or drag-free button controls. Offer a demonstration or step-by-step assistance. Record the sequence result and support used. A teacher should verify any interpretation against observation.',
  },
  {
    title: 'Accessible activity design principles', category: 'Accessibility', objective: 'Present predictable, understandable and adjustable learning tasks.', source: 'SAMANVAYA approved guidance v1',
    content: 'Use concise instructions, one action at a time, predictable page structure, large controls, clear focus states, adequate contrast, optional audio, and ways to repeat instructions, request a break, or stop. Keep encouragement specific and non-punitive. Let the learner control pace. Provide visual and verbal prompts as optional supports and record which support was used.',
  },
  {
    title: 'Support-aware progress recording', category: 'Assessment practice', objective: 'Describe observed task performance and support without assigning a diagnosis.', source: 'SAMANVAYA approved guidance v1',
    content: 'Record the activity version, objective, responses, correctness where meaningful, hints, assistance type, start and finish, and teacher observation. Separate raw evidence from generated summaries. Assistance categories describe what happened during a task and are not diagnoses. Response time is contextual information and must not be treated as intelligence or ability.',
  },
];

function tokenize(value: string) {
  return value.toLowerCase().normalize('NFKD').match(/[\p{L}\p{N}]+/gu) ?? [];
}

export function lexicalScore(query: string, text: string) {
  const terms = new Set(tokenize(query).filter((word) => word.length > 2));
  if (!terms.size) return 0;
  const words = tokenize(text);
  const counts = new Map<string, number>();
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
  let score = 0;
  for (const term of terms) {
    const count = counts.get(term) ?? 0;
    if (count) score += 1 + Math.log1p(count);
  }
  return score / Math.sqrt(Math.max(words.length, 1));
}

function chunks(text: string, size = 850, overlap = 120) {
  const clean = text.replace(/\s+/g, ' ').trim();
  const output: string[] = [];
  for (let start = 0; start < clean.length; start += size - overlap) {
    const part = clean.slice(start, start + size).trim();
    if (part) output.push(part);
    if (start + size >= clean.length) break;
  }
  return output;
}

async function providerEmbeddings(input: string[]) {
  const key = process.env.AI_API_KEY;
  if (!key) return null;
  const base = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const response = await fetch(`${base}/embeddings`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: process.env.AI_EMBEDDING_MODEL || 'text-embedding-3-small', input }),
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new Error(`Embedding provider returned ${response.status}.`);
  const payload = await response.json() as { data?: Array<{ embedding?: number[]; index?: number }> };
  const data = payload.data ?? [];
  if (data.length !== input.length || data.some((item) => !Array.isArray(item.embedding))) throw new Error('Embedding provider returned an invalid response.');
  return data.sort((a, b) => (a.index ?? 0) - (b.index ?? 0)).map((item) => item.embedding as number[]);
}

export async function embedQuery(query: string) {
  const vectors = await providerEmbeddings([query]);
  return vectors?.[0] ?? null;
}

export function cosine(a: number[], b: number[]) {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i]; }
  return aa && bb ? dot / (Math.sqrt(aa) * Math.sqrt(bb)) : 0;
}

export async function indexApprovedResources() {
  const existing = await rows(db.sql.public.RagDocument.select('id', 'title', 'source', 'version', 'category', 'objective', 'language', 'status', 'access', 'content', 'createdAt', 'updatedAt').build());
  let added = 0;
  for (const resource of approvedResources) {
    if (existing.some((row) => row.title === resource.title && row.version === '1')) continue;
    const documentId = randomUUID();
    const textChunks = chunks(resource.content);
    const vectors = await providerEmbeddings(textChunks);
    await db.transaction(async (tx) => {
      await tx.execute(tx.sql.public.RagDocument.insert([{
        id: documentId, title: resource.title, source: resource.source, version: '1',
        category: resource.category, objective: resource.objective, language: 'en',
        status: 'APPROVED', access: 'PUBLIC', content: resource.content,
      }]).build());
      for (let ordinal = 0; ordinal < textChunks.length; ordinal++) {
        const metadata = JSON.stringify({ title: resource.title, source: resource.source, category: resource.category, objective: resource.objective, language: 'en', status: 'APPROVED', access: 'PUBLIC', audience: 'BOTH' });
        await tx.execute(tx.sql.public.RagChunk.insert([{
          id: randomUUID(), documentId, pipeline: 'LEARNING_CONTENT', ordinal,
          content: textChunks[ordinal],
          metadata,
          embedding: vectors ? JSON.stringify(vectors[ordinal]) : null,
        }]).build());
        if (['Accessibility', 'Assessment practice'].includes(resource.category)) {
          await tx.execute(tx.sql.public.RagChunk.insert([{
            id: randomUUID(), documentId, pipeline: 'SUPPORT', ordinal,
            content: textChunks[ordinal], metadata,
            embedding: vectors ? JSON.stringify(vectors[ordinal]) : null,
          }]).build());
        }
      }
    });
    added++;
  }
  return { added, indexed: approvedResources.length };
}

async function retrieveFromPipeline(query: string, pipeline: 'LEARNING_CONTENT' | 'SUPPORT', limit: number): Promise<RagSource[]> {
  const chunksRows = await rows(db.sql.public.RagChunk.select('id', 'documentId', 'pipeline', 'ordinal', 'content', 'embedding', 'metadata', 'createdAt')
    .where(({ pipeline: column }, { eq }) => eq(column, pipeline)).build());
  if (!chunksRows.length) {
    const filtered = pipeline === 'SUPPORT' ? approvedResources.filter((doc) => ['Accessibility', 'Assessment practice'].includes(doc.category)) : approvedResources;
    const docs = filtered.map((doc, index) => ({ ...doc, id: `builtin-${pipeline}-${index}` }));
    return docs.map((doc) => ({ id: doc.id, title: doc.title, source: doc.source, content: doc.content, metadata: { category: doc.category, objective: doc.objective }, score: lexicalScore(query, `${doc.title} ${doc.objective} ${doc.content}`) }))
      .filter((source) => source.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
  }
  const queryVector = await embedQuery(query).catch(() => null);
  const scored = chunksRows.map((row) => {
    const metadata = (typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata) as Record<string, unknown>;
    if (metadata.status && metadata.status !== 'APPROVED') return null;
    const vector = typeof row.embedding === 'string' ? JSON.parse(row.embedding) as number[] : row.embedding as number[] | null;
    const content = String(row.content);
    const semantic = queryVector && vector ? cosine(queryVector, vector) : 0;
    const lexical = lexicalScore(query, `${metadata.title ?? ''} ${content}`);
    const titleBoost = lexicalScore(query, String(metadata.title ?? '')) > 0 ? 0.05 : 0;
    return { id: String(row.id), title: String(metadata.title ?? 'Learning resource'), source: String(metadata.source ?? 'Approved resource'), content, metadata, score: (queryVector && vector ? semantic * 0.75 + lexical * 0.25 : lexical) + titleBoost };
  }).filter((source): source is NonNullable<typeof source> => source !== null);
  return scored.filter((source) => source.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
}

export async function retrieveContent(query: string, limit = 5): Promise<RagSource[]> {
  return retrieveFromPipeline(query, 'LEARNING_CONTENT', limit);
}

export async function retrieveProgress(query: string, evidence: Array<{ id: string; title: string; content: string; createdAt?: string }>, limit = 6): Promise<RagSource[]> {
  // Progress retrieval is deliberately scoped to evidence supplied by the authorization layer.
  return evidence.map((item) => ({
    id: item.id, title: item.title, source: 'Authorized learner record', content: item.content,
    metadata: { createdAt: item.createdAt ?? null, evidenceType: 'observed_record' },
    score: lexicalScore(query, `${item.title} ${item.content}`),
  })).filter((source) => source.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
}

export async function retrieveSupport(query: string, audience: 'TEACHER' | 'PARENT', limit = 5): Promise<RagSource[]> {
  const sources = await retrieveFromPipeline(query, 'SUPPORT', limit * 2);
  return sources.filter((source) => {
    const audienceValue = source.metadata.audience;
    return audienceValue === undefined || audienceValue === 'BOTH' || audienceValue === audience;
  }).slice(0, limit);
}

export async function generateGroundedAnswer(question: string, context: RagSource[], audience: string) {
  const contextText = context.map((source, index) => `[${index + 1}] ${source.title} (${source.source})\n${source.content}`).join('\n\n');
  const key = process.env.AI_API_KEY;
  if (!key || !context.length) {
    const answer = context.length
      ? `Here is guidance from the approved material that matches your question:\n\n${context.slice(0, 3).map((source, index) => `• ${source.content} [${index + 1}]`).join('\n\n')}`
      : 'I could not find approved material that supports an answer. Try a more specific question or ask an educator.';
    return { answer, model: 'grounded-extract-v1', provider: 'local' };
  }
  const base = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const response = await fetch(`${base}/chat/completions`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.AI_CHAT_MODEL || 'gpt-4o-mini', temperature: 0.2,
      messages: [
        { role: 'system', content: `You are SAMANVAYA's ${audience} education assistant. Answer using only the supplied approved sources. Cite every factual claim as [1], [2]. If sources do not answer, say so. Never diagnose, infer emotion or rank a learner. Keep guidance practical and respectful.` },
        { role: 'user', content: `Question: ${question}\n\nApproved context:\n${contextText}` },
      ],
    }), signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`AI provider returned ${response.status}.`);
  const payload = await response.json() as { model?: string; choices?: Array<{ message?: { content?: string } }> };
  const answer = payload.choices?.[0]?.message?.content?.trim();
  if (!answer) throw new Error('AI provider returned an empty answer.');
  return { answer, model: payload.model || process.env.AI_CHAT_MODEL || 'configured-model', provider: 'configured' };
}

export async function indexUploadedDocument(input: {
  title: string; source: string; category: string; objective: string; content: string;
  pipeline: 'LEARNING_CONTENT' | 'SUPPORT'; audience: 'TEACHER' | 'PARENT' | 'BOTH'; version: string; publish: boolean;
}) {
  const documentId = randomUUID();
  const status = input.publish ? 'APPROVED' : 'DRAFT';
  const textChunks = chunks(input.content);
  const vectors = await providerEmbeddings(textChunks);
  await db.transaction(async (tx) => {
    await tx.execute(tx.sql.public.RagDocument.insert([{
      id: documentId, title: input.title, source: input.source, version: input.version,
      category: input.category, objective: input.objective, language: 'en',
      status, access: input.audience === 'BOTH' ? 'PUBLIC' : input.audience, content: input.content,
    }]).build());
    for (let ordinal = 0; ordinal < textChunks.length; ordinal++) {
      const metadata = JSON.stringify({
        title: input.title, source: input.source, category: input.category, objective: input.objective,
        language: 'en', status, access: input.audience, audience: input.audience, version: input.version,
      });
      await tx.execute(tx.sql.public.RagChunk.insert([{
        id: randomUUID(), documentId, pipeline: input.pipeline, ordinal,
        content: textChunks[ordinal], metadata, embedding: vectors ? JSON.stringify(vectors[ordinal]) : null,
      }]).build());
    }
  });
  return { id: documentId, status, chunks: textChunks.length };
}

export async function storeInsight(input: {
  learnerId?: string | null; requestedByUserId: string; agent: string; pipeline: string;
  model: string; response: unknown; evidenceRefs: unknown;
}) {
  const id = randomUUID();
  await execute(db.sql.public.AiInsight.insert([{
    id, learnerId: input.learnerId ?? null, requestedByUserId: input.requestedByUserId,
    agent: input.agent, pipeline: input.pipeline, promptVersion: '1.0', model: input.model,
    response: JSON.stringify(input.response), evidenceRefs: JSON.stringify(input.evidenceRefs), status: 'DRAFT',
  }]).build());
  return id;
}
