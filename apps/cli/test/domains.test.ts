import { describe, expect, it } from 'vitest';
import {
  EXCLUDED_TABLES,
  buildTruncatePlan,
  parseDomainId,
  quoteIdent,
  resolveSeedOrder,
} from '../src/core/domains.js';

describe('domains', () => {
  it('parses numeric and named domain identifiers', () => {
    expect(parseDomainId('1')).toBe(1);
    expect(parseDomainId('org')).toBe(1);
    expect(parseDomainId('organization')).toBe(1);
    expect(parseDomainId('2')).toBe(2);
    expect(parseDomainId('students')).toBe(2);
    expect(parseDomainId('3')).toBe(3);
    expect(parseDomainId('curriculum')).toBe(3);
    expect(parseDomainId('4')).toBeNull();
    expect(parseDomainId('unknown')).toBeNull();
  });

  it('quotes PostgreSQL identifiers safely', () => {
    expect(quoteIdent('books')).toBe('"books"');
    expect(quoteIdent('weird"name')).toBe('"weird""name"');
  });

  it('resolves seed order in FK-dependency order (1 -> 3 -> 2 for all)', () => {
    expect(resolveSeedOrder('all')).toEqual([1, 3, 2]);
    expect(resolveSeedOrder(1)).toEqual([1]);
    expect(resolveSeedOrder(2)).toEqual([2]);
    expect(resolveSeedOrder(3)).toEqual([3]);
  });

  it('excludes __drizzle_migrations when building full database truncate plan', () => {
    expect(EXCLUDED_TABLES.has('__drizzle_migrations')).toBe(true);
    const plan = buildTruncatePlan({
      target: 'all',
      booksOnly: false,
      cascade: false,
      availablePublicTables: ['branches', 'books', '__drizzle_migrations', 'students'],
      dependentCounts: [],
    });

    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    expect(plan.tables).toEqual(['books', 'branches', 'students']);
    expect(plan.truncateSql).toBe(
      'TRUNCATE TABLE "public"."books", "public"."branches", "public"."students" RESTART IDENTITY CASCADE',
    );
  });

  it('builds safe Domain 3 --books-only plan that detaches students.starting_book_id and uses DELETE to avoid touching students', () => {
    const plan = buildTruncatePlan({
      target: 3,
      booksOnly: true,
      cascade: false,
      availablePublicTables: ['curriculum_grades', 'books', 'book_topics', 'students'],
      dependentCounts: [{ table: 'students', column: 'starting_book_id', rowCount: 4 }],
    });

    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    expect(plan.tables).toEqual(['book_topics', 'books']);
    expect(plan.detachStatements).toEqual([
      'UPDATE "public"."students" SET "starting_book_id" = NULL WHERE "starting_book_id" IS NOT NULL',
    ]);
    expect(plan.strategy).toBe('delete');
    expect(plan.clearStatements).toEqual([
      'DELETE FROM "public"."book_topics"',
      'DELETE FROM "public"."books"',
    ]);
    expect(plan.warnings.some((w) => w.includes('4'))).toBe(true);
  });

  it('blocks full Domain 3 truncate when students reference curriculum_grades without --cascade', () => {
    const plan = buildTruncatePlan({
      target: 3,
      booksOnly: false,
      cascade: false,
      availablePublicTables: ['curriculum_grades', 'books', 'book_topics', 'students'],
      dependentCounts: [{ table: 'students', column: 'active_sakamoto_grade_id', rowCount: 12 }],
    });

    expect(plan.ok).toBe(false);
    if (plan.ok) return;
    expect(plan.blockingDependents).toEqual([
      { table: 'students', column: 'active_sakamoto_grade_id', rowCount: 12 },
    ]);
    expect(plan.suggestion).toContain('--books-only');
    expect(plan.suggestion).toContain('--cascade');
  });

  it('allows full Domain 3 truncate when students table has 0 referencing rows', () => {
    const plan = buildTruncatePlan({
      target: 3,
      booksOnly: false,
      cascade: false,
      availablePublicTables: ['curriculum_grades', 'books', 'book_topics', 'students'],
      dependentCounts: [{ table: 'students', column: 'active_sakamoto_grade_id', rowCount: 0 }],
    });

    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    expect(plan.tables).toEqual(['book_topics', 'books', 'curriculum_grades']);
    expect(plan.strategy).toBe('delete');
    expect(plan.clearStatements).toEqual([
      'DELETE FROM "public"."book_topics"',
      'DELETE FROM "public"."books"',
      'DELETE FROM "public"."curriculum_grades"',
    ]);
  });

  it('allows cross-domain truncate when --cascade is explicitly passed and emits warning', () => {
    const plan = buildTruncatePlan({
      target: 1,
      booksOnly: false,
      cascade: true,
      availablePublicTables: ['branches', 'rooms', 'users', 'students'],
      dependentCounts: [{ table: 'students', column: 'branch_id', rowCount: 5 }],
    });

    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    expect(plan.truncateSql).toBe(
      'TRUNCATE TABLE "public"."rooms", "public"."users", "public"."branches" RESTART IDENTITY CASCADE',
    );
    expect(plan.warnings.length).toBeGreaterThan(0);
  });

  it('blocks Domain 2 truncate when whatsapp_conversations has matched_parent_id rows without --cascade', () => {
    const plan = buildTruncatePlan({
      target: 2,
      booksOnly: false,
      cascade: false,
      availablePublicTables: [
        'parents',
        'parent_members',
        'students',
        'student_branch_transfers',
        'whatsapp_conversations',
      ],
      dependentCounts: [
        { table: 'whatsapp_conversations', column: 'matched_parent_id', rowCount: 3 },
      ],
    });

    expect(plan.ok).toBe(false);
    if (plan.ok) return;
    expect(plan.blockingDependents[0]?.table).toBe('whatsapp_conversations');
  });
});
