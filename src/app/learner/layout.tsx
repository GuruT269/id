'use client';

import { Suspense } from 'react';
import { AuthProvider } from '@/components/auth-provider';
import { LearnerFrame } from '@/components/orbit/learner-frame';

export default function LearnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <Suspense fallback={<main className="orbit"><p>Opening the orbit…</p></main>}>
        <LearnerFrame>{children}</LearnerFrame>
      </Suspense>
    </AuthProvider>
  );
}
