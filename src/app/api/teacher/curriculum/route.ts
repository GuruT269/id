import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { db } from '@/prisma/db';
import { requireRole, rows } from '@/lib/server/roles';
import { curriculum } from '@/lib/curriculum';

export async function GET() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  try {
    const existing = await rows(db.sql.public.LearningDomain.select('id', 'key', 'title').build());
    if (!existing.length) {
      await db.transaction(async (tx) => {
        for (const domain of curriculum) {
          const domainId = randomUUID();
          await tx.execute(tx.sql.public.LearningDomain.insert([{ id: domainId, key: domain.key, title: domain.title, summary: domain.summary }]).build());
          for (const skill of domain.skills) {
            const skillId = randomUUID();
            await tx.execute(tx.sql.public.Skill.insert([{ id: skillId, domainId, key: skill.key, title: skill.title }]).build());
            for (const objective of skill.objectives) {
              await tx.execute(tx.sql.public.LearningObjective.insert([{ id: randomUUID(), skillId, key: objective.key, statement: objective.statement }]).build());
            }
          }
        }
      });
    }
    const domains = await rows(db.sql.public.LearningDomain.select('id', 'key', 'title', 'summary').build());
    const skills = await rows(db.sql.public.Skill.select('id', 'domainId', 'key', 'title').build());
    const objectives = await rows(db.sql.public.LearningObjective.select('id', 'skillId', 'key', 'statement').build());
    return NextResponse.json({ domains, skills, objectives, source: 'database' });
  } catch {
    return NextResponse.json({ domains: curriculum, source: 'catalog', warning: 'Curriculum tables are not available yet. Showing the code catalog.' });
  }
}
