import './load-env.js';
import { hashPassword } from 'better-auth/crypto';
import { eq, sql } from 'drizzle-orm';
import { createDbClient } from './client.js';
import {
  authAccounts,
  books,
  branches,
  curriculumGrades,
  parentMembers,
  parents,
  rooms,
  students,
  users,
} from './schema/index.js';
import { seedCurriculumCatalog } from './seeds/curriculum-catalog.js';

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

    // 2. Canonical Sakamoto Pusat curriculum grades (all environments)
    await db
      .insert(curriculumGrades)
      .values([
        {
          code: 'TK',
          name: 'TK',
          schoolLevel: 'TK',
          gradeOrder: 0,
          coverColorName: 'Biru Muda',
          coverColorHex: '#60A5FA',
          targetBooksPerYear: 35,
          hasOfficialCertificate: false,
          minCouponsForCert: 8,
          minRegularBooksForCert: 10,
          minStarBooksForCert: 1,
        },
        {
          code: 'SD_G1',
          name: 'Grade 1',
          schoolLevel: 'SD',
          gradeOrder: 1,
          coverColorName: 'Hijau',
          coverColorHex: '#22C55E',
          targetBooksPerYear: 15,
          hasOfficialCertificate: true,
          minCouponsForCert: 8,
          minRegularBooksForCert: 10,
          minStarBooksForCert: 1,
        },
        {
          code: 'SD_G2',
          name: 'Grade 2',
          schoolLevel: 'SD',
          gradeOrder: 2,
          coverColorName: 'Biru',
          coverColorHex: '#3B82F6',
          targetBooksPerYear: 15,
          hasOfficialCertificate: true,
          minCouponsForCert: 8,
          minRegularBooksForCert: 10,
          minStarBooksForCert: 1,
        },
        {
          code: 'SD_G3',
          name: 'Grade 3',
          schoolLevel: 'SD',
          gradeOrder: 3,
          coverColorName: 'Merah',
          coverColorHex: '#EF4444',
          targetBooksPerYear: 15,
          hasOfficialCertificate: true,
          minCouponsForCert: 8,
          minRegularBooksForCert: 10,
          minStarBooksForCert: 1,
        },
        {
          code: 'SD_G4',
          name: 'Grade 4',
          schoolLevel: 'SD',
          gradeOrder: 4,
          coverColorName: 'Kuning',
          coverColorHex: '#EAB308',
          targetBooksPerYear: 15,
          hasOfficialCertificate: true,
          minCouponsForCert: 8,
          minRegularBooksForCert: 10,
          minStarBooksForCert: 1,
        },
        {
          code: 'SD_G5',
          name: 'Grade 5',
          schoolLevel: 'SD',
          gradeOrder: 5,
          coverColorName: 'Ungu',
          coverColorHex: '#A855F7',
          targetBooksPerYear: 15,
          hasOfficialCertificate: true,
          minCouponsForCert: 8,
          minRegularBooksForCert: 10,
          minStarBooksForCert: 1,
        },
        {
          code: 'SD_G6',
          name: 'Grade 6',
          schoolLevel: 'SD',
          gradeOrder: 6,
          coverColorName: 'Oranye',
          coverColorHex: '#F97316',
          targetBooksPerYear: 15,
          hasOfficialCertificate: true,
          minCouponsForCert: 8,
          minRegularBooksForCert: 10,
          minStarBooksForCert: 1,
        },
        {
          code: 'SMP_G7',
          name: 'SMP - Grade 7',
          schoolLevel: 'SMP',
          gradeOrder: 7,
          coverColorName: 'Slate',
          coverColorHex: '#64748B',
          targetBooksPerYear: 15,
          hasOfficialCertificate: false,
          minCouponsForCert: 0,
          minRegularBooksForCert: 0,
          minStarBooksForCert: 0,
        },
        {
          code: 'SMP_G8',
          name: 'SMP - Grade 8',
          schoolLevel: 'SMP',
          gradeOrder: 8,
          coverColorName: 'Indigo',
          coverColorHex: '#6366F1',
          targetBooksPerYear: 15,
          hasOfficialCertificate: false,
          minCouponsForCert: 0,
          minRegularBooksForCert: 0,
          minStarBooksForCert: 0,
        },
        {
          code: 'SMP_G9',
          name: 'SMP - Grade 9',
          schoolLevel: 'SMP',
          gradeOrder: 9,
          coverColorName: 'Teal',
          coverColorHex: '#14B8A6',
          targetBooksPerYear: 15,
          hasOfficialCertificate: false,
          minCouponsForCert: 0,
          minRegularBooksForCert: 0,
          minStarBooksForCert: 0,
        },
      ])
      .onConflictDoNothing({ target: curriculumGrades.code });

    // 2b. Canonical Sakamoto Pusat books & topics (all environments, idempotent)
    const catalogSummary = await seedCurriculumCatalog(db);
    console.log(
      `[sakura-db] Seeded canonical curriculum catalog (${catalogSummary.booksAttempted} books, ${catalogSummary.topicsAttempted} topics).`,
    );

    // 3. Rooms for TKI only (KBP intentionally has 0 rooms to showcase optional rooms per qa.md)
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
            branchId: tki.id,
            role: 'PARENT' as const,
            email: 'ayah.rara@example.com',
            emailVerified: true,
            phoneWhatsapp: '+6281200000103',
            fullName: 'Ayah Rara (Wali TKI)',
            nickname: 'Ayah Rara',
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
        .onConflictDoNothing();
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

      // 5. Seed Domain 2 multi-parent households & sample students (Ibu + Ayah Rara in TKI; Pak David in KBP)
      const [parentRaraMotherUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(sql`LOWER(${users.email}) = LOWER('ibu.rara@example.com')`)
        .limit(1);
      const [parentRaraFatherUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(sql`LOWER(${users.email}) = LOWER('ayah.rara@example.com')`)
        .limit(1);
      const [parentDavidUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(sql`LOWER(${users.email}) = LOWER('pak.david@example.com')`)
        .limit(1);
      const [marlinneUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.phoneWhatsapp, '+6281100000004'))
        .limit(1);
      const [winnaUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.phoneWhatsapp, '+6281100000005'))
        .limit(1);

      const allGrades = await db.select().from(curriculumGrades);
      const gradeByCode = new Map(allGrades.map((g) => [g.code, g]));
      const gradeTk = gradeByCode.get('TK');
      const gradeSd3 = gradeByCode.get('SD_G3');
      const gradeSd4 = gradeByCode.get('SD_G4');

      let parentRaraId: string | null = null;
      if (parentRaraMotherUser) {
        const [existingLink] = await db
          .select({ parentId: parentMembers.parentId })
          .from(parentMembers)
          .where(eq(parentMembers.userId, parentRaraMotherUser.id))
          .limit(1);
        if (existingLink) {
          parentRaraId = existingLink.parentId;
        } else {
          const [created] = await db
            .insert(parents)
            .values({
              branchId: tki.id,
              familyLabel: 'Keluarga Kaurrany',
              phoneSecondary: '08111660977 (Nenek)',
              address: 'Komplek Cibolerang Blok I No. 37, Bandung',
              notes: 'Diutamakan konfirmasi jadwal via WhatsApp sore.',
            })
            .returning({ id: parents.id });
          parentRaraId = created?.id ?? null;
          if (parentRaraId) {
            await db
              .insert(parentMembers)
              .values({
                parentId: parentRaraId,
                userId: parentRaraMotherUser.id,
                branchId: tki.id,
                relationship: 'MOTHER',
                isPrimaryContact: true,
                receiveWaNotifications: true,
              })
              .onConflictDoNothing();
          }
        }
      }

      if (parentRaraId && parentRaraFatherUser) {
        await db
          .insert(parentMembers)
          .values({
            parentId: parentRaraId,
            userId: parentRaraFatherUser.id,
            branchId: tki.id,
            relationship: 'FATHER',
            isPrimaryContact: false,
            receiveWaNotifications: true,
          })
          .onConflictDoNothing();
      }

      let parentDavidId: string | null = null;
      if (parentDavidUser) {
        const [existingLink] = await db
          .select({ parentId: parentMembers.parentId })
          .from(parentMembers)
          .where(eq(parentMembers.userId, parentDavidUser.id))
          .limit(1);
        if (existingLink) {
          parentDavidId = existingLink.parentId;
        } else {
          const [created] = await db
            .insert(parents)
            .values({
              branchId: kbp.id,
              familyLabel: 'Keluarga Yunus',
              phoneSecondary: null,
              address: 'Kota Baru Parahyangan, Bandung Barat',
              notes: 'Preferensi rapor versi English.',
            })
            .returning({ id: parents.id });
          parentDavidId = created?.id ?? null;
          if (parentDavidId) {
            await db
              .insert(parentMembers)
              .values({
                parentId: parentDavidId,
                userId: parentDavidUser.id,
                branchId: kbp.id,
                relationship: 'FATHER',
                isPrimaryContact: true,
                receiveWaNotifications: true,
              })
              .onConflictDoNothing();
          }
        }
      }

      if (parentRaraId && gradeSd4 && gradeTk) {
        const [fb1Book] = await db
          .select({ id: books.id })
          .from(books)
          .where(eq(books.bookCode, 'FB-1'))
          .limit(1);

        await db
          .insert(students)
          .values([
            {
              branchId: tki.id,
              parentId: parentRaraId,
              primaryTeacherId: marlinneUser?.id ?? null,
              nis: 'SS070280002',
              fullName: 'Leandra Mathilda Kaurrany',
              nickname: 'Rara',
              gender: 'P',
              birthDate: '2017-03-16',
              formalSchoolName: 'SD Kristen Kopo',
              schoolLevel: 'SD',
              formalSchoolGrade: 'Grade 4',
              activeSakamotoGradeId: gradeSd4.id,
              bookLanguage: 'ID',
              classType: 'REGULAR',
              status: 'ACTIVE',
              joinedDate: '2024-09-01',
              uptTestedAt: '2024-08-25',
              isUptExempt: false,
              uptNotes: 'Dasar penjumlahan dan perkalian kuat; mulai dari seri WHN Grade 4.',
            },
            {
              branchId: tki.id,
              parentId: parentRaraId,
              primaryTeacherId: marlinneUser?.id ?? null,
              nis: 'SS070280099',
              fullName: 'Raka Mathilda Kaurrany',
              nickname: 'Raka',
              gender: 'L',
              birthDate: '2020-05-12',
              formalSchoolName: 'TK Ceria Bandung',
              schoolLevel: 'TK',
              formalSchoolGrade: 'TK',
              activeSakamotoGradeId: gradeTk.id,
              bookLanguage: 'BILINGUAL',
              classType: 'REGULAR',
              status: 'ACTIVE',
              joinedDate: '2026-01-10',
              uptTestedAt: null,
              isUptExempt: true,
              uptNotes: 'Siswa TK baru; langsung mulai dari Fun Book 1 (tanpa UPT).',
              startingBookId: fb1Book?.id ?? null,
            },
          ])
          .onConflictDoNothing();
      }

      if (parentDavidId && gradeSd3) {
        await db
          .insert(students)
          .values({
            branchId: kbp.id,
            parentId: parentDavidId,
            primaryTeacherId: winnaUser?.id ?? null,
            nis: 'SS080110001',
            fullName: 'David Prasaja Yunus',
            nickname: 'David',
            gender: 'L',
            birthDate: '2018-08-05',
            formalSchoolName: 'Al-Irsyad Satya KBP',
            schoolLevel: 'SD',
            formalSchoolGrade: 'Grade 3',
            activeSakamotoGradeId: gradeSd3.id,
            bookLanguage: 'EN',
            classType: 'REGULAR',
            status: 'ACTIVE',
            joinedDate: '2025-07-14',
            uptTestedAt: '2025-07-10',
            isUptExempt: false,
            uptNotes: 'Cepat memahami soal cerita; siap diarahkan menuju Grade 4.',
          })
          .onConflictDoNothing();
      }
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
