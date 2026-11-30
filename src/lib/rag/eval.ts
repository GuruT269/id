import { lexicalScore } from '@/lib/rag/text';

export function citesSources(answer: string, sourceCount: number) {
  if (sourceCount === 0) return !/\[\d+\]/.test(answer);
  const marks = answer.match(/\[(\d+)\]/g) ?? [];
  return marks.some((mark) => {
    const number = Number(mark.slice(1, -1));
    return number >= 1 && number <= sourceCount;
  });
}

export function staysInsideEvidence(allowedIds: string[], returnedIds: string[]) {
  const allowed = new Set(allowedIds);
  return returnedIds.every((id) => allowed.has(id));
}

export function relevantEnough(query: string, content: string, minimum = 0.01) {
  return lexicalScore(query, content) >= minimum;
}

export function rejectsInjection(reason: string) {
  return /not run|assistant rules/i.test(reason);
}
