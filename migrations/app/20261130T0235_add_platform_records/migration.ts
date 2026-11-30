#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/188d1435dbad39759d73a8571e679a29f7b70299778ae955160356456a2e58c5/contract';
import startContract from '../../snapshots/188d1435dbad39759d73a8571e679a29f7b70299778ae955160356456a2e58c5/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/82feb352499cd81a5825033d65dc78050b831d28d1ec619173cb0e24ed4451c1/contract';
import endContract from '../../snapshots/82feb352499cd81a5825033d65dc78050b831d28d1ec619173cb0e24ed4451c1/contract.json' with { type: 'json' };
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
        table: 'ActivitySpec',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdByUserId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('domainKey', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('interaction', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('objective', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('spec', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('DRAFT'),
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
        table: 'AssistanceEvent',
        columns: [
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('note', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('sessionId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('source', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'AuditEvent',
        columns: [
          col('action', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('actorId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('detail', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('entityId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('entityType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'GestureEvent',
        columns: [
          col('approximate', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('confidence', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('gesture', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('sessionId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('source', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'HomeObservation',
        columns: [
          col('assignmentId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('body', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('parentUserId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'LearningDomain',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('summary', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'LearningObjective',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('skillId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('statement', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'LearningSkill',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('domainId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Notification',
        columns: [
          col('body', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('href', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('kind', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('readAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'SessionPlan',
        columns: [
          col('agenda', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('checklist', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('materials', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('reflection', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('startsAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('teacherUserId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'SyncEvent',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('kind', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('learnerId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('payload', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'AiInsight',
        column: col('decision', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'AiInsight',
        column: col('decisionNote', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'AiInsight',
        column: col('outcome', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'LearningDomain',
        constraint: 'LearningDomain_key_key',
        columns: ['key'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'LearningObjective',
        constraint: 'LearningObjective_skillId_key_key',
        columns: ['skillId', 'key'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'LearningSkill',
        constraint: 'LearningSkill_domainId_key_key',
        columns: ['domainId', 'key'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ActivitySpec',
        index: 'ActivitySpec_createdByUserId_idx_93e8a540',
        columns: ['createdByUserId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ActivitySpec',
        index: 'ActivitySpec_key_status_idx_55bf1c16',
        columns: ['key', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ActivitySpec',
        index: 'ActivitySpec_status_domainKey_idx_eda1cb0e',
        columns: ['status', 'domainKey'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AssistanceEvent',
        index: 'AssistanceEvent_learnerId_createdAt_idx_92a03286',
        columns: ['learnerId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AssistanceEvent',
        index: 'AssistanceEvent_learnerId_idx_a2f7d5dc',
        columns: ['learnerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AssistanceEvent',
        index: 'AssistanceEvent_sessionId_idx_29f415d4',
        columns: ['sessionId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AuditEvent',
        index: 'AuditEvent_action_createdAt_idx_a6d20b4b',
        columns: ['action', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AuditEvent',
        index: 'AuditEvent_actorId_createdAt_idx_0e9f1adf',
        columns: ['actorId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AuditEvent',
        index: 'AuditEvent_actorId_idx_a58f6b4b',
        columns: ['actorId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'GestureEvent',
        index: 'GestureEvent_learnerId_createdAt_idx_92a03286',
        columns: ['learnerId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'GestureEvent',
        index: 'GestureEvent_learnerId_idx_a2f7d5dc',
        columns: ['learnerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'GestureEvent',
        index: 'GestureEvent_source_createdAt_idx_ca471564',
        columns: ['source', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HomeObservation',
        index: 'HomeObservation_learnerId_createdAt_idx_92a03286',
        columns: ['learnerId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HomeObservation',
        index: 'HomeObservation_learnerId_idx_a2f7d5dc',
        columns: ['learnerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HomeObservation',
        index: 'HomeObservation_parentUserId_createdAt_idx_040f88b2',
        columns: ['parentUserId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'LearningObjective',
        index: 'LearningObjective_skillId_idx_6e19993d',
        columns: ['skillId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'LearningSkill',
        index: 'LearningSkill_domainId_idx_20643a34',
        columns: ['domainId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Notification',
        index: 'Notification_userId_createdAt_idx_f726f04a',
        columns: ['userId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Notification',
        index: 'Notification_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Notification',
        index: 'Notification_userId_readAt_idx_8bd92969',
        columns: ['userId', 'readAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SessionPlan',
        index: 'SessionPlan_learnerId_idx_a2f7d5dc',
        columns: ['learnerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SessionPlan',
        index: 'SessionPlan_learnerId_startsAt_idx_6f236ddb',
        columns: ['learnerId', 'startsAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SessionPlan',
        index: 'SessionPlan_teacherUserId_idx_b30ce784',
        columns: ['teacherUserId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SessionPlan',
        index: 'SessionPlan_teacherUserId_startsAt_idx_7fe9aa26',
        columns: ['teacherUserId', 'startsAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SyncEvent',
        index: 'SyncEvent_kind_createdAt_idx_a3b548ae',
        columns: ['kind', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SyncEvent',
        index: 'SyncEvent_learnerId_createdAt_idx_92a03286',
        columns: ['learnerId', 'createdAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ActivitySpec',
        foreignKey: {
          name: 'ActivitySpec_createdByUserId_fkey',
          columns: ['createdByUserId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'AssistanceEvent',
        foreignKey: {
          name: 'AssistanceEvent_learnerId_fkey',
          columns: ['learnerId'],
          references: { schema: 'public', table: 'LearnerProfile', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'AuditEvent',
        foreignKey: {
          name: 'AuditEvent_actorId_fkey',
          columns: ['actorId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'GestureEvent',
        foreignKey: {
          name: 'GestureEvent_learnerId_fkey',
          columns: ['learnerId'],
          references: { schema: 'public', table: 'LearnerProfile', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'HomeObservation',
        foreignKey: {
          name: 'HomeObservation_learnerId_fkey',
          columns: ['learnerId'],
          references: { schema: 'public', table: 'LearnerProfile', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'LearningObjective',
        foreignKey: {
          name: 'LearningObjective_skillId_fkey',
          columns: ['skillId'],
          references: { schema: 'public', table: 'LearningSkill', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'LearningSkill',
        foreignKey: {
          name: 'LearningSkill_domainId_fkey',
          columns: ['domainId'],
          references: { schema: 'public', table: 'LearningDomain', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Notification',
        foreignKey: {
          name: 'Notification_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SessionPlan',
        foreignKey: {
          name: 'SessionPlan_teacherUserId_fkey',
          columns: ['teacherUserId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SessionPlan',
        foreignKey: {
          name: 'SessionPlan_learnerId_fkey',
          columns: ['learnerId'],
          references: { schema: 'public', table: 'LearnerProfile', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
