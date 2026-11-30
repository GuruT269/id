export const consentPurposes = ['parent_progress_sharing', 'ai_progress_analysis', 'camera', 'data_sharing'] as const;
export type ConsentPurpose = (typeof consentPurposes)[number];
export type ConsentState = 'GRANTED' | 'DENIED' | 'REVOKED' | 'ABSENT';

export type ConsentRow = { purpose: string; status: string; recordedAt: string | Date };

export function latestConsentStatus(records: ConsentRow[], purpose: string): ConsentState {
  const matches = records
    .filter((row) => row.purpose === purpose)
    .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime());
  const status = matches[0]?.status;
  if (status === 'GRANTED' || status === 'DENIED' || status === 'REVOKED') return status;
  return 'ABSENT';
}

export function learnerAiAllowed(input: { featureEnabled: boolean; records: ConsentRow[] }) {
  return input.featureEnabled && latestConsentStatus(input.records, 'ai_progress_analysis') === 'GRANTED';
}

export function cameraAllowed(records: ConsentRow[]) {
  return latestConsentStatus(records, 'camera') === 'GRANTED';
}
