#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/101fd40765a0bc32b23a865d7d182d7f83dfda88bd75237c7530302672fd970d/contract';
import startContract from '../../snapshots/101fd40765a0bc32b23a865d7d182d7f83dfda88bd75237c7530302672fd970d/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/75ae68466ea751bc13192313a4f1e8a4506fc4ee757651d353ceb938df6e4054/contract';
import endContract from '../../snapshots/75ae68466ea751bc13192313a4f1e8a4506fc4ee757651d353ceb938df6e4054/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'LearningActivityAttempt',
        columns: [
          col('activityKey', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('activityVersion', 'text', {
            notNull: true,
            default: lit('1'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('completedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('correctMatches', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('responseAttempts', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('startedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('totalItems', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'LearningActivityAttempt',
        index: 'LearningActivityAttempt_learnerId_activityKey_idx_80aad806',
        columns: ['learnerId', 'activityKey'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'LearningActivityAttempt',
        index: 'LearningActivityAttempt_learnerId_createdAt_idx_92a03286',
        columns: ['learnerId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'LearningActivityAttempt',
        index: 'LearningActivityAttempt_learnerId_idx_a2f7d5dc',
        columns: ['learnerId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'LearningActivityAttempt',
        foreignKey: {
          name: 'LearningActivityAttempt_learnerId_fkey',
          columns: ['learnerId'],
          references: { schema: 'public', table: 'LearnerProfile', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
