export type DomainId = 1 | 2 | 3;

export interface ExternalReference {
  readonly table: string;
  readonly column: string;
  readonly targetTable: string;
  readonly nullable: boolean;
  readonly note: string;
}

export interface DomainDefinition {
  readonly id: DomainId;
  readonly slug: 'organization' | 'students' | 'curriculum';
  readonly label: string;
  readonly description: string;
  /** Tables ordered child-first so non-CASCADE truncation succeeds when no external refs exist. */
  readonly tables: readonly string[];
  /** Cross-domain tables referencing this domain's tables. */
  readonly externalRefs: readonly ExternalReference[];
}

export const EXCLUDED_TABLES: ReadonlySet<string> = new Set(['__drizzle_migrations']);

export const DOMAIN_DEFINITIONS: Readonly<Record<DomainId, DomainDefinition>> = {
  1: {
    id: 1,
    slug: 'organization',
    label: 'Domain 1 — Organization & Users',
    description: 'Branches (TKI, KBP), rooms, and staff/user accounts.',
    tables: ['rooms', 'users', 'branches'],
    externalRefs: [
      { table: 'parents', column: 'branch_id', targetTable: 'branches', nullable: false, note: 'Domain 2 households' },
      { table: 'students', column: 'branch_id', targetTable: 'branches', nullable: false, note: 'Domain 2 students' },
      { table: 'students', column: 'primary_teacher_id', targetTable: 'users', nullable: true, note: 'Assigned primary teachers' },
      { table: 'parent_members', column: 'user_id', targetTable: 'users', nullable: false, note: 'Domain 2 parent logins' },
      { table: 'student_branch_transfers', column: 'approved_by_user_id', targetTable: 'users', nullable: false, note: 'Transfer audit records' },
      { table: 'auth_sessions', column: 'user_id', targetTable: 'users', nullable: false, note: 'Active auth sessions' },
      { table: 'auth_accounts', column: 'user_id', targetTable: 'users', nullable: false, note: 'Auth credentials/OAuth accounts' },
      { table: 'whatsapp_sessions', column: 'branch_id', targetTable: 'branches', nullable: false, note: 'WAHA branch sessions' },
      { table: 'student_sync_profiles', column: 'branch_id', targetTable: 'branches', nullable: false, note: 'Student sync profiles' },
      { table: 'student_sync_runs', column: 'executed_by_user_id', targetTable: 'users', nullable: false, note: 'Student sync audit runs' },
      { table: 'storage_objects', column: 'branch_id', targetTable: 'branches', nullable: true, note: 'Uploaded object metadata' },
    ],
  },
  2: {
    id: 2,
    slug: 'students',
    label: 'Domain 2 — Parents & Students',
    description: 'Parent households, linked parent logins, students, and branch transfer logs.',
    tables: ['student_branch_transfers', 'students', 'parent_members', 'parents'],
    externalRefs: [
      {
        table: 'whatsapp_conversations',
        column: 'matched_parent_id',
        targetTable: 'parents',
        nullable: true,
        note: 'WhatsApp conversations linked to parent households',
      },
    ],
  },
  3: {
    id: 3,
    slug: 'curriculum',
    label: 'Domain 3 — Curriculum & Books',
    description: 'Canonical Sakamoto curriculum grades, books, and book topics.',
    tables: ['book_topics', 'books', 'curriculum_grades'],
    externalRefs: [
      {
        table: 'students',
        column: 'starting_book_id',
        targetTable: 'books',
        nullable: true,
        note: 'Students starting book reference (can be detached safely with --books-only)',
      },
      {
        table: 'students',
        column: 'active_sakamoto_grade_id',
        targetTable: 'curriculum_grades',
        nullable: false,
        note: 'Active student Sakamoto grade (CASCADE would wipe students!)',
      },
    ],
  },
};

export const DOMAIN_LIST: readonly DomainDefinition[] = [
  DOMAIN_DEFINITIONS[1],
  DOMAIN_DEFINITIONS[2],
  DOMAIN_DEFINITIONS[3],
];

const DOMAIN_ALIAS_MAP = new Map<string, DomainId>([
  ['1', 1],
  ['domain1', 1],
  ['domain-1', 1],
  ['org', 1],
  ['organization', 1],
  ['2', 2],
  ['domain2', 2],
  ['domain-2', 2],
  ['student', 2],
  ['students', 2],
  ['3', 3],
  ['domain3', 3],
  ['domain-3', 3],
  ['curriculum', 3],
  ['books', 3],
]);

export function parseDomainId(raw: string): DomainId | null {
  return DOMAIN_ALIAS_MAP.get(raw.trim().toLowerCase()) ?? null;
}

export function quoteIdent(identifier: string): string {
  return `"${identifier.replaceAll('"', '""')}"`;
}

export function resolveSeedOrder(target: DomainId | 'all'): DomainId[] {
  if (target === 'all') {
    // Dependency order: branches/users (1) -> grades/books (3) -> sample parents/students (2)
    return [1, 3, 2];
  }
  return [target];
}

export interface DependentCount {
  readonly table: string;
  readonly column: string;
  readonly rowCount: number;
}

export interface TruncatePlanInput {
  readonly target: DomainId | 'all';
  readonly booksOnly: boolean;
  readonly cascade: boolean;
  readonly availablePublicTables: readonly string[];
  readonly dependentCounts: readonly DependentCount[];
}

export type TruncatePlanResult =
  | {
      readonly ok: true;
      readonly tables: readonly string[];
      readonly strategy: 'truncate' | 'delete';
      readonly detachStatements: readonly string[];
      readonly clearStatements: readonly string[];
      readonly truncateSql: string;
      readonly useCascade: boolean;
      readonly warnings: readonly string[];
      readonly affectedDependents: readonly DependentCount[];
    }
  | {
      readonly ok: false;
      readonly error: string;
      readonly blockingDependents: readonly DependentCount[];
      readonly suggestion: string;
    };

export function getTargetTables(
  target: DomainId | 'all',
  booksOnly: boolean,
  availablePublicTables: readonly string[],
): string[] {
  const availableSet = new Set(availablePublicTables);
  if (target === 'all') {
    return availablePublicTables
      .filter((name) => !EXCLUDED_TABLES.has(name))
      .sort((a, b) => a.localeCompare(b));
  }

  const def = DOMAIN_DEFINITIONS[target];
  const baseTables = target === 3 && booksOnly ? ['book_topics', 'books'] : def.tables;
  return baseTables.filter((name) => availableSet.has(name));
}

export function getExternalRefsForPlan(
  target: DomainId | 'all',
  booksOnly: boolean,
): readonly ExternalReference[] {
  if (target === 'all') {
    return [];
  }
  const def = DOMAIN_DEFINITIONS[target];
  if (target === 3 && booksOnly) {
    return def.externalRefs.filter((ref) => ref.targetTable === 'books');
  }
  return def.externalRefs;
}

export function buildTruncatePlan(input: TruncatePlanInput): TruncatePlanResult {
  const tables = getTargetTables(input.target, input.booksOnly, input.availablePublicTables);
  const warnings: string[] = [];

  if (tables.length === 0) {
    return {
      ok: false,
      error: 'No matching public tables found to truncate.',
      blockingDependents: [],
      suggestion: 'Run "sakura-cli db status" to inspect existing schema tables.',
    };
  }

  const qualifiedList = tables.map((name) => `"public".${quoteIdent(name)}`).join(', ');

  if (input.target === 'all') {
    const truncateSql = `TRUNCATE TABLE ${qualifiedList} RESTART IDENTITY CASCADE`;
    return {
      ok: true,
      tables,
      strategy: 'truncate',
      detachStatements: [],
      clearStatements: [truncateSql],
      truncateSql,
      useCascade: true,
      warnings: ['All public application tables will be truncated (migration history preserved).'],
      affectedDependents: [],
    };
  }

  const nonZeroDependents = input.dependentCounts.filter((dep) => dep.rowCount > 0);
  const detachStatements: string[] = [];
  const blockingDependents: DependentCount[] = [];

  if (input.target === 3 && input.booksOnly) {
    const startingBookRef = nonZeroDependents.find(
      (dep) => dep.table === 'students' && dep.column === 'starting_book_id',
    );
    if (startingBookRef) {
      detachStatements.push(
        `UPDATE "public"."students" SET "starting_book_id" = NULL WHERE "starting_book_id" IS NOT NULL`,
      );
      warnings.push(
        `Will detach ${startingBookRef.rowCount} row(s) in students.starting_book_id (set to NULL) to preserve students and curriculum_grades.`,
      );
    }

    const otherRefs = nonZeroDependents.filter(
      (dep) => !(dep.table === 'students' && dep.column === 'starting_book_id'),
    );
    blockingDependents.push(...otherRefs);
  } else {
    blockingDependents.push(...nonZeroDependents);
  }

  if (blockingDependents.length > 0 && !input.cascade) {
    const summary = blockingDependents
      .map((dep) => `${dep.table}.${dep.column} (${dep.rowCount} row(s))`)
      .join(', ');
    const suggestion =
      input.target === 3 && !input.booksOnly
        ? 'Use "--books-only" to safely clear only books & book_topics (preserving students and curriculum_grades), or pass "--cascade" if you intentionally want to wipe dependent tables.'
        : 'Pass "--cascade" only if you intentionally want PostgreSQL to cascade-truncate those dependent tables.';
    return {
      ok: false,
      error: `Refusing to truncate Domain ${input.target} because cross-domain rows still reference it: ${summary}.`,
      blockingDependents,
      suggestion,
    };
  }

  if (blockingDependents.length > 0 && input.cascade) {
    const summary = blockingDependents
      .map((dep) => `${dep.table}.${dep.column} (${dep.rowCount} row(s))`)
      .join(', ');
    warnings.push(`CASCADE enabled — dependent rows will also be affected: ${summary}.`);
  }

  const useCascade = input.cascade && blockingDependents.length > 0;
  // PostgreSQL rejects TRUNCATE (without CASCADE) whenever ANY external table declares an FK
  // referencing a target table—even if that table has 0 referencing rows. For non-CASCADE domain
  // clears, use FK-safe child-first DELETE FROM inside a single transaction so Postgres itself
  // enforces cross-domain safety and can never silently wipe dependent tables.
  const strategy: 'truncate' | 'delete' = useCascade ? 'truncate' : 'delete';
  const truncateSql = `TRUNCATE TABLE ${qualifiedList} RESTART IDENTITY${useCascade ? ' CASCADE' : ''}`;
  const clearStatements =
    strategy === 'truncate'
      ? [truncateSql]
      : tables.map((name) => `DELETE FROM "public".${quoteIdent(name)}`);

  return {
    ok: true,
    tables,
    strategy,
    detachStatements,
    clearStatements,
    truncateSql,
    useCascade,
    warnings,
    affectedDependents: nonZeroDependents,
  };
}
