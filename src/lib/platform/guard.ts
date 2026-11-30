const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()) {
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true as const, remaining: limit - 1 };
  }
  if (current.count >= limit) return { ok: false as const, remaining: 0, retryAt: current.resetAt };
  current.count += 1;
  return { ok: true as const, remaining: limit - current.count };
}

export function resetRateLimits() {
  buckets.clear();
}

const injectionPatterns = [
  /ignore (all |any )?(previous|prior|above) instructions/i,
  /disregard (the |your )?(system|developer|previous)/i,
  /you are now/i,
  /system prompt/i,
  /reveal (your |the )?(hidden|system)/i,
  /<\s*script/i,
  /```/,
];

export function inspectUntrustedText(input: string) {
  const text = input.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 1200);
  const flagged = injectionPatterns.some((pattern) => pattern.test(input));
  return { text, flagged };
}

export function cleanUploadedText(input: string) {
  return input
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200_000);
}
