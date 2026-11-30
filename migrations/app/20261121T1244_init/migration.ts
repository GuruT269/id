#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/101fd40765a0bc32b23a865d7d182d7f83dfda88bd75237c7530302672fd970d/contract';
import endContract from '../../snapshots/101fd40765a0bc32b23a865d7d182d7f83dfda88bd75237c7530302672fd970d/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'ConsentRecord',
        columns: [
          col('consentVersion', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('purpose', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('recordedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('recordedByUserId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('revokedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'ConsentRecord_status_check_9303fa6f',
            sql`"status" IN ('GRANTED', 'DENIED', 'REVOKED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'LearnerProfile',
        columns: [
          col('accessibilityConfig', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('dateOfBirth', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('displayName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('preferredTheme', 'text', {
            notNull: true,
            default: lit('calm_pastel'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'ParentLearner',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('parentId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'ParentLearner_status_check_ef341ec4',
            sql`"status" IN ('PENDING', 'ACTIVE', 'SUSPENDED', 'REVOKED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'ParentProfile',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('displayName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'TeacherLearner',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('learnerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('teacherId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'TeacherLearner_status_check_ef341ec4',
            sql`"status" IN ('PENDING', 'ACTIVE', 'SUSPENDED', 'REVOKED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'TeacherProfile',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('displayName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'User',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('isActive', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('passwordHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'User_role_check_2b82e5f9',
            sql`"role" IN ('LEARNER', 'TEACHER', 'PARENT')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'LearnerProfile',
        constraint: 'LearnerProfile_userId_key',
        columns: ['userId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ParentLearner',
        constraint: 'ParentLearner_parentId_learnerId_key',
        columns: ['parentId', 'learnerId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ParentProfile',
        constraint: 'ParentProfile_userId_key',
        columns: ['userId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'TeacherLearner',
        constraint: 'TeacherLearner_teacherId_learnerId_key',
        columns: ['teacherId', 'learnerId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'TeacherProfile',
        constraint: 'TeacherProfile_userId_key',
        columns: ['userId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_email_key',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ConsentRecord',
        index: 'ConsentRecord_learnerId_idx_a2f7d5dc',
        columns: ['learnerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ConsentRecord',
        index: 'ConsentRecord_learnerId_purpose_idx_6c92b26c',
        columns: ['learnerId', 'purpose'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ConsentRecord',
        index: 'ConsentRecord_recordedByUserId_idx_29221a0d',
        columns: ['recordedByUserId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ParentLearner',
        index: 'ParentLearner_learnerId_idx_a2f7d5dc',
        columns: ['learnerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ParentLearner',
        index: 'ParentLearner_learnerId_status_idx_a3fcc523',
        columns: ['learnerId', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ParentLearner',
        index: 'ParentLearner_parentId_idx_6a68f597',
        columns: ['parentId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'TeacherLearner',
        index: 'TeacherLearner_learnerId_idx_a2f7d5dc',
        columns: ['learnerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'TeacherLearner',
        index: 'TeacherLearner_learnerId_status_idx_a3fcc523',
        columns: ['learnerId', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'TeacherLearner',
        index: 'TeacherLearner_teacherId_idx_bc266660',
        columns: ['teacherId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'User',
        index: 'User_role_isActive_idx_d369089a',
        columns: ['role', 'isActive'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ConsentRecord',
        foreignKey: {
          name: 'ConsentRecord_learnerId_fkey',
          columns: ['learnerId'],
          references: { schema: 'public', table: 'LearnerProfile', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ConsentRecord',
        foreignKey: {
          name: 'ConsentRecord_recordedByUserId_fkey',
          columns: ['recordedByUserId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'LearnerProfile',
        foreignKey: {
          name: 'LearnerProfile_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ParentLearner',
        foreignKey: {
          name: 'ParentLearner_parentId_fkey',
          columns: ['parentId'],
          references: { schema: 'public', table: 'ParentProfile', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ParentLearner',
        foreignKey: {
          name: 'ParentLearner_learnerId_fkey',
          columns: ['learnerId'],
          references: { schema: 'public', table: 'LearnerProfile', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ParentProfile',
        foreignKey: {
          name: 'ParentProfile_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'TeacherLearner',
        foreignKey: {
          name: 'TeacherLearner_teacherId_fkey',
          columns: ['teacherId'],
          references: { schema: 'public', table: 'TeacherProfile', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'TeacherLearner',
        foreignKey: {
          name: 'TeacherLearner_learnerId_fkey',
          columns: ['learnerId'],
          references: { schema: 'public', table: 'LearnerProfile', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'TeacherProfile',
        foreignKey: {
          name: 'TeacherProfile_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
