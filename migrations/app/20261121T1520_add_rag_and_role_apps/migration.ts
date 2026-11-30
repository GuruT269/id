#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/188d1435dbad39759d73a8571e679a29f7b70299778ae955160356456a2e58c5/contract';
import endContract from '../../snapshots/188d1435dbad39759d73a8571e679a29f7b70299778ae955160356456a2e58c5/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/75ae68466ea751bc13192313a4f1e8a4506fc4ee757651d353ceb938df6e4054/contract';
import startContract from '../../snapshots/75ae68466ea751bc13192313a4f1e8a4506fc4ee757651d353ceb938df6e4054/contract.json' with { type: 'json' };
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
        table: 'ActivityAssignment',
        columns: [
          col('activityKey', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('dueAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('feedback', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('objective', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('ASSIGNED'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('teacherId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'AiInsight',
        columns: [
          col('agent', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('evidenceRefs', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('model', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('pipeline', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('promptVersion', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('requestedByUserId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('response', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('reviewedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('reviewedByUserId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('DRAFT'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'GamificationRecord',
        columns: [
          col('activitiesCompleted', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('badges', 'jsonb', {
            notNull: true,
            default: lit([]),
            codecRef: { codecId: 'pg/jsonb@1' },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('currentStreak', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('lastActivityAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('learnerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('longestStreak', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('totalStars', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('unlockedCharacters', 'jsonb', {
            notNull: true,
            default: lit([]),
            codecRef: { codecId: 'pg/jsonb@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'LearningSession',
        columns: [
          col('activityKey', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('assistanceLevel', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('attempts', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('completed', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('completedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('correctItems', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('durationSeconds', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('metadata', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('score', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('starsEarned', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('startedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('totalItems', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'MindBodySession',
        columns: [
          col('activityType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('completedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('durationSeconds', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'RagChunk',
        columns: [
          col('content', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('documentId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('embedding', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('metadata', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('ordinal', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('pipeline', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'RagDocument',
        columns: [
          col('access', 'text', {
            notNull: true,
            default: lit('PUBLIC'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('content', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('language', 'text', {
            notNull: true,
            default: lit('en'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('objective', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('source', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('APPROVED'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('version', 'text', {
            notNull: true,
            default: lit('1'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'TeacherObservation',
        columns: [
          col('body', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('sessionId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('teacherId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('visibility', 'text', {
            notNull: true,
            default: lit('TEACHER'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'GamificationRecord',
        constraint: 'GamificationRecord_learnerId_key',
        columns: ['learnerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ActivityAssignment',
        index: 'ActivityAssignment_learnerId_status_idx_a3fcc523',
        columns: ['learnerId', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ActivityAssignment',
        index: 'ActivityAssignment_teacherId_learnerId_idx_9e8de1d5',
        columns: ['teacherId', 'learnerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AiInsight',
        index: 'AiInsight_learnerId_status_createdAt_idx_acf5d9cc',
        columns: ['learnerId', 'status', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'LearningSession',
        index: 'LearningSession_learnerId_activityKey_idx_80aad806',
        columns: ['learnerId', 'activityKey'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'LearningSession',
        index: 'LearningSession_learnerId_category_idx_486190fe',
        columns: ['learnerId', 'category'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'LearningSession',
        index: 'LearningSession_learnerId_createdAt_idx_92a03286',
        columns: ['learnerId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'LearningSession',
        index: 'LearningSession_learnerId_idx_a2f7d5dc',
        columns: ['learnerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'MindBodySession',
        index: 'MindBodySession_learnerId_createdAt_idx_92a03286',
        columns: ['learnerId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'MindBodySession',
        index: 'MindBodySession_learnerId_idx_a2f7d5dc',
        columns: ['learnerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'RagChunk',
        index: 'RagChunk_pipeline_documentId_idx_6cc5f448',
        columns: ['pipeline', 'documentId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'RagDocument',
        index: 'RagDocument_status_category_idx_91e0c3fb',
        columns: ['status', 'category'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'TeacherObservation',
        index: 'TeacherObservation_learnerId_createdAt_idx_92a03286',
        columns: ['learnerId', 'createdAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'GamificationRecord',
        foreignKey: {
          name: 'GamificationRecord_learnerId_fkey',
          columns: ['learnerId'],
          references: { schema: 'public', table: 'LearnerProfile', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'LearningSession',
        foreignKey: {
          name: 'LearningSession_learnerId_fkey',
          columns: ['learnerId'],
          references: { schema: 'public', table: 'LearnerProfile', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MindBodySession',
        foreignKey: {
          name: 'MindBodySession_learnerId_fkey',
          columns: ['learnerId'],
          references: { schema: 'public', table: 'LearnerProfile', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
