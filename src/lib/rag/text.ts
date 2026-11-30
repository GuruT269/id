export function tokenize(value: string) {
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

export function chunks(text: string, size = 850, overlap = 120) {
  const clean = text.replace(/\s+/g, ' ').trim();
  const output: string[] = [];
  for (let start = 0; start < clean.length; start += size - overlap) {
    const part = clean.slice(start, start + size).trim();
    if (part) output.push(part);
    if (start + size >= clean.length) break;
  }
  return output;
}

export function audienceAllowed(metadataAudience: unknown, audience: 'TEACHER' | 'PARENT') {
  return metadataAudience === undefined || metadataAudience === 'BOTH' || metadataAudience === audience || metadataAudience === null;
}
