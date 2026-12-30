import './load-env.js';
import { hashPassword } from 'better-auth/crypto';
import { eq, sql } from 'drizzle-orm';
import { createDbClient } from './client.js';
import { authAccounts, branches, rooms, users } from './schema/index.js';

const DEFAULT_MIGRATION_URL = 'postgresql://postgres:postgres@localhost:5432/sakura_dev';
const DEFAULT_SUPER_ADMIN_EMAIL = 'jeffreycahyono@gmail.com';
const DEFAULT_SEED_DEV_PASSWORD = 'SakuraDev123!';

async function main() {
  const connectionString =
    process.env.DATABASE_MIGRATION_URL ?? process.env.DATABASE_URL ?? DEFAULT_MIGRATION_URL;
  const superAdminEmail = (
    process.env.BOOTSTRAP_SUPER_ADMIN_EMAIL ?? DEFAULT_SUPER_ADMIN_EMAIL
  )
    .trim()
    .toLowerCase();
  const isProduction = process.env.NODE_ENV === 'production';
  const devPassword = process.env.SEED_DEV_PASSWORD ?? DEFAULT_SEED_DEV_PASSWORD;

  const { db, pool } = createDbClient(connectionString);

  try {
    console.log('[sakura-db] Seeding Domain 1 & Auth bootstrap data...');

    // 1. Branches (TKI & KBP)
    await db
      .insert(branches)
      .values([
        {
          code: 'TKI',
          name: 'Sakamoto Center JMC Kopo TKI',
          legalEntityName: 'CV Kreatif Tangkas Logika',
          bankName: 'BCA',
          bankAccountNumber: '5151386688',
          bankAccountHolder: 'CV Kreatif Tangkas Logika',
          address: 'Taman Kopo Indah, Bandung',
          phoneWhatsapp: '+6281122334401',
          directorName: 'Vanny',
          defaultMaxSlotCapacity: 5,
          showEhbNumericScore: true,
          restrictTop3Predicates: false,
          isActive: true,
        },
        {
          code: 'KBP',
          name: 'Sakamoto Center Kota Baru Parahyangan',
          legalEntityName: null,
          bankName: null,
          bankAccountNumber: null,
          bankAccountHolder: null,
          address: 'Kota Baru Parahyangan, Bandung Barat',
          phoneWhatsapp: '+6281122334402',
          directorName: 'Vanny',
          defaultMaxSlotCapacity: 5,
          showEhbNumericScore: false,
          restrictTop3Predicates: true,
          isActive: true,
        },
      ])
      .onConflictDoNothing({ target: branches.code });

    const [tki] = await db.select().from(branches).where(eq(branches.code, 'TKI')).limit(1);
    const [kbp] = await db.select().from(branches).where(eq(branches.code, 'KBP')).limit(1);

    if (!tki || !kbp) {
      throw new Error('Failed to resolve seeded TKI or KBP branches.');
    }

    // 2. Rooms for TKI only (KBP intentionally has 0 rooms to showcase optional rooms per qa.md)
    await db
      .insert(rooms)
      .values([
        { branchId: tki.id, name: 'Ruang TK', dedicatedLevel: 'TK', capacity: 5, isActive: true },
        { branchId: tki.id, name: 'Ruang SD 1', dedicatedLevel: 'SD', capacity: 5, isActive: true },
        { branchId: tki.id, name: 'Ruang SD 2', dedicatedLevel: 'SD', capacity: 5, isActive: true },
        { branchId: tki.id, name: 'Ruang SD 3', dedicatedLevel: 'SD', capacity: 5, isActive: true },
        { branchId: tki.id, name: 'Ruang SD 4', dedicatedLevel: 'SD', capacity: 5, isActive: true },
      ])
      .onConflictDoNothing({ target: [rooms.branchId, rooms.name] });

    // 3. Staff & sample parent users (dev/test includes sample parents for Login As preview)
    const staffSeed = [
      {
        branchId: null,
        role: 'SUPER_ADMIN' as const,
        email: superAdminEmail,
        emailVerified: true,
        phoneWhatsapp: '+6281100000000',
        fullName: 'Jeffrey Cahyono',
        nickname: 'Jeffrey',
        teacherSpecialization: null,
        isActive: true,
      },
      {
        branchId: null,
        role: 'OWNER' as const,
        email: 'vanny@sakamoto-center.id',
        emailVerified: true,
        phoneWhatsapp: '+6281100000001',
        fullName: 'Vanny',
        nickname: 'Ms. Vanny',
        teacherSpecialization: null,
        isActive: true,
      },
      {
        branchId: tki.id,
        role: 'BRANCH_ADMIN' as const,
        email: 'dina@sakamoto-center.id',
        emailVerified: true,
        phoneWhatsapp: '+6281100000002',
        fullName: 'Dina',
        nickname: 'Dina',
        teacherSpecialization: null,
        isActive: true,
      },
      {
        branchId: kbp.id,
        role: 'BRANCH_ADMIN' as const,
        email: 'bella@sakamoto-center.id',
        emailVerified: true,
        phoneWhatsapp: '+6281100000003',
        fullName: 'Bella',
        nickname: 'Bella',
        teacherSpecialization: null,
        isActive: true,
      },
      {
        branchId: tki.id,
        role: 'TEACHER' as const,
        email: 'marlinne@sakamoto-center.id',
        emailVerified: true,
        phoneWhatsapp: '+6281100000004',
        fullName: 'Marlinne',
        nickname: 'Ms. Marlinne',
        teacherSpecialization: 'SD Grade 1-2',
        isActive: true,
      },
      {
        branchId: kbp.id,
        role: 'TEACHER' as const,
        email: 'winna@sakamoto-center.id',
        emailVerified: true,
        phoneWhatsapp: '+6281100000005',
        fullName: 'Winna',
        nickname: 'Ms. Winna',
        teacherSpecialization: 'SD Grade 3-4',
        isActive: true,
      },
    ];

    const sampleParentsSeed = isProduction
      ? []
      : [
          {
            branchId: tki.id,
            role: 'PARENT' as const,
            email: 'ibu.rara@example.com',
            emailVerified: true,
            phoneWhatsapp: '+6281200000101',
            fullName: 'Ibu Rara (Wali TKI)',
            nickname: 'Ibu Rara',
            teacherSpecialization: null,
            isActive: true,
          },
          {
            branchId: kbp.id,
            role: 'PARENT' as const,
            email: 'pak.david@example.com',
            emailVerified: true,
            phoneWhatsapp: '+6281200000102',
            fullName: 'Pak David (Wali KBP)',
            nickname: 'Pak David',
            teacherSpecialization: null,
            isActive: true,
          },
        ];

    for (const userRow of [...staffSeed, ...sampleParentsSeed]) {
      await db
        .insert(users)
        .values(userRow)
        .onConflictDoNothing({ target: users.phoneWhatsapp });
    }

    // 4. Upsert dev credential accounts outside production so local email+password login works
    if (!isProduction) {
      const passwordHash = await hashPassword(devPassword);
      for (const staff of staffSeed) {
        const [resolved] = await db
          .select({ id: users.id })
          .from(users)
          .where(sql`LOWER(${users.email}) = LOWER(${staff.email})`)
          .limit(1);

        if (!resolved) continue;

        await db
          .insert(authAccounts)
          .values({
            id: `cred-${resolved.id}`,
            userId: resolved.id,
            accountId: resolved.id,
            providerId: 'credential',
            password: passwordHash,
          })
          .onConflictDoNothing({ target: [authAccounts.providerId, authAccounts.accountId] });
      }
      console.log(
        `[sakura-db] Seeded dev password credentials for ${staffSeed.length} staff accounts (env SEED_DEV_PASSWORD).`,
      );
    }

    console.log(
      `[sakura-db] Seed completed (SUPER_ADMIN: ${superAdminEmail}, TKI: 5 rooms, KBP: 0 rooms, ${staffSeed.length} staff, ${sampleParentsSeed.length} sample parents).`,
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('[sakura-db] Seed failed:', err);
  process.exit(1);
});
