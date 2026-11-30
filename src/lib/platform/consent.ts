export type ConsentRow = {
  purpose: string;
  status: string;
  recordedAt: string | Date;
};

export const consentPurposes = [
  'parent_progress_sharing',
  'ai_progress_analysis',
  'data_sharing',
  'camera_processing',
] as const;

export type ConsentPurpose = (typeof consentPurposes)[number];

export function latestConsent(records: ConsentRow[], purpose: string): ConsentRow | null {
  const matches = records
    .filter((record) => record.purpose === purpose)
    .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime());
  return matches[0] ?? null;
}

export function consentIsGranted(records: ConsentRow[], purpose: string): boolean {
  return latestConsent(records, purpose)?.status === 'GRANTED';
}

/** Revocation is the newest record for that purpose. Older grants do not stay active. */
export function consentIsRevoked(records: ConsentRow[], purpose: string): boolean {
  const latest = latestConsent(records, purpose);
  return latest?.status === 'REVOKED' || latest?.status === 'DENIED';
}
