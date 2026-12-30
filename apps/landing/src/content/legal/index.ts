import { SITE_CONFIG, type Locale } from '../../lib/site-config';

export interface LegalSection {
  readonly id: string;
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
}

export interface LegalDocument {
  readonly title: string;
  readonly subtitle: string;
  readonly metaDescription: string;
  readonly effectiveDateLabel: string;
  readonly effectiveDate: string;
  readonly lastUpdatedLabel: string;
  readonly summaryBox: {
    readonly heading: string;
    readonly text: string;
  };
  readonly sections: readonly LegalSection[];
}

const PRIVACY_EN: LegalDocument = {
  title: 'Privacy Policy',
  subtitle:
    'How SAKURA — Sakamoto Center collects, uses, protects, and deletes personal data across our web portals and Google Sign-In integration.',
  metaDescription:
    'Privacy Policy for SAKURA — Sakamoto Center (sakuracenter.id, parent.sakuracenter.id, admin.sakuracenter.id), including Google API Services User Data Policy Limited Use disclosures.',
  effectiveDateLabel: 'Effective Date',
  effectiveDate: SITE_CONFIG.legalEffectiveDate,
  lastUpdatedLabel: 'Last updated',
  summaryBox: {
    heading: 'Google OAuth & Data Privacy Summary',
    text: 'SAKURA uses Google Sign-In strictly to verify pre-registered, invite-only accounts for Sakamoto Center staff and parents/legal guardians. We request only basic identity scopes (openid, email, profile). We never sell your data, never display third-party ads, and never use Google user data to train AI models.',
  },
  sections: [
    {
      id: 'identity-and-scope',
      heading: '1. Who We Are and Scope of This Policy',
      paragraphs: [
        'SAKURA — Sakamoto Center ("SAKURA", "we", "our", or "us") is the official operational and learning progress platform for Sakamoto Center JMC Kopo TKI (operated under CV Kreatif Tangkas Logika, Bandung) and Sakamoto Center Kota Baru Parahyangan (KBP, Bandung Barat), Indonesia.',
        'This Privacy Policy applies to our public website at https://www.sakuracenter.id, the Parent Portal at https://parent.sakuracenter.id, the Admin & Teacher Portal at https://admin.sakuracenter.id, and the supporting API service at https://api.sakuracenter.id.',
      ],
    },
    {
      id: 'google-user-data',
      heading: '2. Google User Data & OAuth Scopes We Access',
      paragraphs: [
        'When you choose "Sign in with Google", SAKURA requests only basic, non-sensitive Google OAuth 2.0 scopes:',
      ],
      bullets: [
        'openid — to uniquely identify your authenticated Google session.',
        'https://www.googleapis.com/auth/userinfo.email — to match your verified Gmail address against a pre-registered SAKURA account.',
        'https://www.googleapis.com/auth/userinfo.profile — to retrieve your display name and profile picture (optional) for account identification inside the portal.',
      ],
    },
    {
      id: 'how-we-use-google-data',
      heading: '3. How We Use Google User Data',
      paragraphs: [
        'SAKURA operates strictly on an invite-only basis. Public self-registration is disabled. We use the Google user data listed above solely to:',
      ],
      bullets: [
        'Authenticate pre-registered staff accounts (Super Admin, Owner, Branch Admin, and Teacher) accessing https://admin.sakuracenter.id.',
        'Verify and link pre-registered parent or legal guardian accounts accessing https://parent.sakuracenter.id after phone/branch verification.',
        'Maintain secure login sessions (HttpOnly cookies scoped to .sakuracenter.id) and record security audit logs (login timestamp, account identifier, and authentication method).',
      ],
    },
    {
      id: 'limited-use',
      heading: '4. Google API Services User Data Policy (Limited Use)',
      paragraphs: [
        "SAKURA's use and transfer to any other app of information received from Google APIs will adhere to the Google API Services User Data Policy (https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.",
        'We never sell, rent, or trade Google user data or personal information to third parties. We do not use Google user data for targeted advertising, marketing profiling, creditworthiness checks, or training generalized artificial intelligence or machine learning models.',
      ],
    },
    {
      id: 'other-data-collected',
      heading: '5. Additional Operational & Educational Data',
      paragraphs: [
        'In addition to Google Sign-In identity fields, SAKURA processes operational data entered by authorized Sakamoto Center staff and parents during enrollment and ongoing instruction:',
      ],
      bullets: [
        'Account & contact data: full name, WhatsApp phone number, secondary phone, email address, home address, and branch assignment (TKI or KBP).',
        'Student academic records: official student ID (NIS), school grade, Sakamoto curriculum level, book & page progress, attendance logs, Evaluation of Learning Outcomes (EHB) results, monthly 3-page PDF reports, certificate eligibility, and reward points ledger.',
        'Billing & scheduling records: class schedules, reschedule/leave requests, package status, invoices, payment verification proofs, and certificate coupon records.',
        'Security & audit logs: session metadata, authentication events, and audited administrative actions (such as role-restricted "Login As" support sessions).',
      ],
    },
    {
      id: 'children-privacy',
      heading: "6. Children's Privacy",
      paragraphs: [
        'SAKURA serves families with students in Kindergarten (TK), Elementary School (SD), and Junior High School (SMP). However, all SAKURA user accounts, Google Sign-In connections, and WhatsApp OTP logins are created exclusively for adult staff members and parents or legal guardians.',
        'Students and children under 18 do not sign in to SAKURA and are not permitted to connect personal Google accounts to the platform. Student educational records are accessible only to authorized branch staff and the verified parent/legal guardian linked to that student.',
      ],
    },
    {
      id: 'security-and-storage',
      heading: '7. Data Security, Multi-Branch Isolation & Sub-processors',
      paragraphs: [
        'We apply industry-standard technical and organizational safeguards aligned with Indonesia Personal Data Protection Law (UU PDP No. 27/2022):',
      ],
      bullets: [
        'Encryption in transit (HTTPS/TLS) across sakuracenter.id, parent.sakuracenter.id, admin.sakuracenter.id, and api.sakuracenter.id.',
        'Strict multi-branch isolation enforced by PostgreSQL Row-Level Security (RLS) so TKI and KBP branch staff cannot access each other’s student or family records.',
        'Private S3-compatible object storage (IDrive e2) for monthly PDF reports, payment proofs, and attachments, accessed only via short-lived presigned URLs.',
        'Cloudflare edge infrastructure for static landing pages, DNS, and DDoS protection.',
        'Limited reporting to Sakamoto Indonesia (Head Office) strictly for official curriculum registration, Student ID (NIS) issuance, and annual certificates.',
      ],
    },
    {
      id: 'retention-and-deletion',
      heading: '8. Data Retention, Revocation & Deletion Rights (UU PDP)',
      paragraphs: [
        'We retain account and academic data only for as long as the student is actively enrolled or as required for educational certificate records and legal/tax accounting obligations in Indonesia.',
        'You can revoke SAKURA’s access to your Google account at any time directly from your Google Account permissions page at https://myaccount.google.com/permissions.',
        'Under Indonesia’s UU PDP No. 27/2022, parents, guardians, and staff may request access, correction, export, or deletion of personal data by emailing admin@sakuracenter.id from their registered email address. We verify requester identity and respond within 14 business days.',
      ],
    },
    {
      id: 'contact',
      heading: '9. Changes & Contact Information',
      paragraphs: [
        'We may update this Privacy Policy as SAKURA evolves. Any material changes will be published on this page with an updated effective date.',
        'For privacy questions, Google OAuth inquiries, or data deletion requests, please contact our team at admin@sakuracenter.id.',
      ],
    },
  ],
};

const PRIVACY_ID: LegalDocument = {
  title: 'Kebijakan Privasi',
  subtitle:
    'Penjelasan bagaimana SAKURA — Sakamoto Center mengumpulkan, menggunakan, melindungi, dan menghapus data pribadi pada portal web serta integrasi Login Google.',
  metaDescription:
    'Kebijakan Privasi SAKURA — Sakamoto Center (sakuracenter.id, parent.sakuracenter.id, admin.sakuracenter.id) sesuai UU PDP No. 27/2022 dan Google API Services User Data Policy.',
  effectiveDateLabel: 'Tanggal Berlaku',
  effectiveDate: SITE_CONFIG.legalEffectiveDate,
  lastUpdatedLabel: 'Terakhir diperbarui',
  summaryBox: {
    heading: 'Ringkasan Privasi & Google OAuth',
    text: 'SAKURA menggunakan Login Google hanya untuk memverifikasi akun terdaftar (invite-only) milik staf dan orang tua/wali siswa Sakamoto Center. Kami hanya meminta izin dasar (openid, email, profile). Kami tidak pernah menjual data Anda, tidak menayangkan iklan pihak ketiga, dan tidak menggunakan data Google untuk melatih model AI.',
  },
  sections: [
    {
      id: 'identitas-ruang-lingkup',
      heading: '1. Identitas & Ruang Lingkup',
      paragraphs: [
        'SAKURA — Sakamoto Center adalah platform operasional dan pelaporan perkembangan belajar resmi untuk Sakamoto Center JMC Kopo TKI (di bawah CV Kreatif Tangkas Logika, Bandung) dan Sakamoto Center Kota Baru Parahyangan (KBP, Bandung Barat), Indonesia.',
        'Kebijakan ini berlaku untuk situs publik https://www.sakuracenter.id, Portal Orang Tua https://parent.sakuracenter.id, Portal Admin & Guru https://admin.sakuracenter.id, dan layanan API https://api.sakuracenter.id.',
      ],
    },
    {
      id: 'data-google',
      heading: '2. Data Pengguna Google & Scope OAuth yang Diakses',
      paragraphs: [
        'Saat Anda memilih "Masuk dengan Google", SAKURA hanya meminta scope dasar non-sensitif Google OAuth 2.0:',
      ],
      bullets: [
        'openid — untuk mengidentifikasi sesi autentikasi Google secara unik.',
        'https://www.googleapis.com/auth/userinfo.email — untuk mencocokkan alamat Gmail terverifikasi dengan akun SAKURA yang sudah terdaftar.',
        'https://www.googleapis.com/auth/userinfo.profile — untuk menampilkan nama lengkap dan foto profil (opsional) di dalam portal.',
      ],
    },
    {
      id: 'penggunaan-data-google',
      heading: '3. Cara Kami Menggunakan Data Google',
      paragraphs: [
        'SAKURA menerapkan kebijakan invite-only (tanpa pendaftaran publik). Data akun Google digunakan semata-mata untuk:',
      ],
      bullets: [
        'Mengautentikasi akun staf terdaftar (Super Admin, Owner, Admin Cabang, dan Guru) di https://admin.sakuracenter.id.',
        'Memverifikasi dan menautkan akun orang tua/wali terdaftar di https://parent.sakuracenter.id.',
        'Menjaga keamanan sesi login (cookie HttpOnly pada .sakuracenter.id) serta mencatat log audit keamanan.',
      ],
    },
    {
      id: 'limited-use',
      heading: '4. Kepatuhan Google API Services User Data Policy (Limited Use)',
      paragraphs: [
        'Penggunaan dan transfer informasi yang diterima SAKURA dari Google API mematuhi Google API Services User Data Policy (https://developers.google.com/terms/api-services-user-data-policy), termasuk ketentuan Limited Use.',
        'Kami tidak pernah menjual, menyewakan, atau memperdagangkan data pengguna Google maupun data pribadi lainnya kepada pihak ketiga, tidak menggunakannya untuk iklan tertarget, dan tidak menggunakannya untuk melatih model AI/ML umum.',
      ],
    },
    {
      id: 'data-operasional',
      heading: '5. Data Operasional & Akademik Tambahan',
      paragraphs: [
        'Selain identitas login Google, SAKURA mengelola data operasional yang dicatat staf dan orang tua terdaftar:',
      ],
      bullets: [
        'Data kontak & akun: nama lengkap, nomor WhatsApp, email, alamat, dan cabang terdaftar (TKI atau KBP).',
        'Rekam akademik siswa: Nomor Induk Siswa (NIS), kelas sekolah, tingkat kurikulum Sakamoto, progres buku & halaman, presensi, hasil EHB, rapor PDF bulanan 3 halaman, kelayakan sertifikat, dan saldo poin hadiah.',
        'Data jadwal & administrasi biaya: jadwal kelas, reschedule/cuti, status paket kursus, invoice, bukti transfer pembayaran, dan kupon sertifikat.',
      ],
    },
    {
      id: 'privasi-anak',
      heading: '6. Privasi Anak',
      paragraphs: [
        'Meskipun SAKURA menyimpan catatan perkembangan belajar siswa jenjang TK, SD, dan SMP, seluruh akun login SAKURA—termasuk Login Google dan OTP WhatsApp—hanya diberikan kepada staf dewasa serta orang tua/wali yang sah.',
        'Siswa di bawah 18 tahun tidak masuk ke sistem dan tidak menghubungkan akun Google pribadi mereka ke SAKURA.',
      ],
    },
    {
      id: 'keamanan-data',
      heading: '7. Keamanan Data & Isolasi Multi-Cabang',
      paragraphs: [
        'Kami menerapkan langkah perlindungan sesuai Undang-Undang Pelindungan Data Pribadi (UU PDP No. 27/2022):',
      ],
      bullets: [
        'Enkripsi penuh HTTPS/TLS pada seluruh subdomain sakuracenter.id.',
        'Isolasi data antar cabang TKI dan KBP menggunakan PostgreSQL Row-Level Security (RLS).',
        'Penyimpanan objek privat (IDrive e2 S3) untuk PDF rapor dan bukti bayar dengan tautan presigned URL berbatas waktu.',
        'Infrastruktur Cloudflare untuk keamanan DNS dan halaman statis.',
      ],
    },
    {
      id: 'retensi-penghapusan',
      heading: '8. Retensi, Pencabutan Akses & Penghapusan Data (UU PDP)',
      paragraphs: [
        'Data disimpan selama siswa aktif atau selama diperlukan untuk arsip sertifikat resmi dan kewajiban pembukuan hukum di Indonesia.',
        'Anda dapat mencabut akses SAKURA ke akun Google Anda kapan saja melalui halaman izin akun Google di https://myaccount.google.com/permissions.',
        'Sesuai UU PDP No. 27/2022, permintaan akses, koreksi, atau penghapusan data pribadi dapat dikirimkan ke admin@sakuracenter.id. Kami akan memverifikasi identitas pemohon dan merespons maksimal dalam 14 hari kerja.',
      ],
    },
    {
      id: 'kontak',
      heading: '9. Perubahan & Kontak',
      paragraphs: [
        'Pembaruan Kebijakan Privasi akan dipublikasikan di halaman ini beserta tanggal berlaku terbaru.',
        'Untuk pertanyaan privasi, verifikasi Google OAuth, atau permintaan penghapusan data, hubungi admin@sakuracenter.id.',
      ],
    },
  ],
};

const TERMS_EN: LegalDocument = {
  title: 'Terms of Service',
  subtitle:
    'Terms governing access to SAKURA — Sakamoto Center websites and web portals for enrolled families and authorized staff.',
  metaDescription:
    'Terms of Service for SAKURA — Sakamoto Center across sakuracenter.id, parent.sakuracenter.id, and admin.sakuracenter.id.',
  effectiveDateLabel: 'Effective Date',
  effectiveDate: SITE_CONFIG.legalEffectiveDate,
  lastUpdatedLabel: 'Last updated',
  summaryBox: {
    heading: 'Key Terms at a Glance',
    text: 'SAKURA is an invite-only platform exclusively for authorized Sakamoto Center staff and parents/legal guardians of enrolled students. Account credentials must be kept secure and may not be shared outside your family or authorized role.',
  },
  sections: [
    {
      id: 'acceptance',
      heading: '1. Acceptance of Terms',
      paragraphs: [
        'By accessing or using https://www.sakuracenter.id, https://parent.sakuracenter.id, or https://admin.sakuracenter.id (collectively, "SAKURA — Sakamoto Center"), you agree to be bound by these Terms of Service and our Privacy Policy (/privacy).',
      ],
    },
    {
      id: 'eligibility',
      heading: '2. Invite-Only Eligibility & Account Responsibilities',
      paragraphs: [
        'SAKURA operates strictly on an invite-only basis with public self-registration disabled. Access is granted solely to:',
      ],
      bullets: [
        'Authorized staff of Sakamoto Center JMC Kopo TKI and Kota Baru Parahyangan (Super Admin, Owner, Branch Admin, and Teacher).',
        'Parents or legal guardians of students actively or previously enrolled at a participating Sakamoto Center branch.',
      ],
    },
    {
      id: 'account-security',
      heading: '3. Credentials & Acceptable Use',
      paragraphs: [
        'You are responsible for safeguarding your Google account and WhatsApp OTP access used to sign in to SAKURA. You agree not to:',
      ],
      bullets: [
        'Attempt to access accounts, branches, or student records outside your assigned permissions.',
        'Scrape, reverse engineer, disrupt, or probe the security of SAKURA portals or APIs.',
        'Redistribute copyrighted Sakamoto curriculum materials, worksheets, or confidential staff records without written authorization.',
      ],
    },
    {
      id: 'operational-policies',
      heading: '4. Academic Records & Center Policies',
      paragraphs: [
        'Class scheduling, capacity limits, reschedule quotas, leave eligibility, billing due dates, coupon calculations, annual certificate criteria, and cross-branch transfer rules displayed inside SAKURA reflect official Sakamoto Center enrollment policies.',
        'Where an administrative record requires clarification (for example, attendance duration or EHB evaluation), please contact your branch administrator or email admin@sakuracenter.id.',
      ],
    },
    {
      id: 'intellectual-property',
      heading: '5. Intellectual Property',
      paragraphs: [
        'The SAKURA platform interface, software, trademarks, and Sakamoto Center branding remain the property of Sakamoto Center and its licensors. Sakamoto Japanese Math Method curriculum titles, modules, and certificates remain the intellectual property of Sakamoto Indonesia and its affiliated licensors.',
      ],
    },
    {
      id: 'privacy',
      heading: '6. Privacy',
      paragraphs: [
        'Your use of SAKURA, including Google Sign-In, is also governed by our Privacy Policy available at https://www.sakuracenter.id/privacy (Indonesian version at https://www.sakuracenter.id/id/privacy).',
      ],
    },
    {
      id: 'availability',
      heading: '7. Service Availability & Disclaimers',
      paragraphs: [
        'We strive to keep SAKURA accurate, secure, and available, but scheduled maintenance, internet outages, or third-party service interruptions (such as Google OAuth, WhatsApp delivery, or cloud infrastructure) may temporarily affect access.',
        'SAKURA is provided on an "as is" and "as available" basis to support center operations and parent communication.',
      ],
    },
    {
      id: 'termination',
      heading: '8. Suspension & Termination',
      paragraphs: [
        'We reserve the right to suspend or deactivate any account if a user leaves employment, completes enrollment without active access needs, or violates these Terms or security guidelines. Administrative impersonation ("Login As") performed for authorized troubleshooting is logged in immutable audit trails.',
      ],
    },
    {
      id: 'governing-law',
      heading: '9. Changes, Governing Law & Contact',
      paragraphs: [
        'We may update these Terms of Service from time to time by posting a revised version on this page. These Terms are governed by the laws of the Republic of Indonesia.',
        'For questions regarding these Terms of Service, please contact admin@sakuracenter.id.',
      ],
    },
  ],
};

const TERMS_ID: LegalDocument = {
  title: 'Syarat & Ketentuan Layanan',
  subtitle:
    'Ketentuan penggunaan situs dan portal SAKURA — Sakamoto Center bagi orang tua/wali siswa terdaftar serta staf resmi.',
  metaDescription:
    'Syarat dan Ketentuan Layanan SAKURA — Sakamoto Center untuk sakuracenter.id, parent.sakuracenter.id, dan admin.sakuracenter.id.',
  effectiveDateLabel: 'Tanggal Berlaku',
  effectiveDate: SITE_CONFIG.legalEffectiveDate,
  lastUpdatedLabel: 'Terakhir diperbarui',
  summaryBox: {
    heading: 'Ringkasan Ketentuan Utama',
    text: 'SAKURA adalah platform invite-only khusus staf resmi Sakamoto Center dan orang tua/wali siswa terdaftar. Harap jaga keamanan kredensial Google maupun WhatsApp Anda.',
  },
  sections: [
    {
      id: 'penerimaan',
      heading: '1. Penerimaan Syarat',
      paragraphs: [
        'Dengan mengakses https://www.sakuracenter.id, https://parent.sakuracenter.id, atau https://admin.sakuracenter.id ("SAKURA — Sakamoto Center"), Anda menyetujui Syarat & Ketentuan Layanan ini serta Kebijakan Privasi kami (/privacy dan /id/privacy).',
      ],
    },
    {
      id: 'kelayakan-akun',
      heading: '2. Akses Invite-Only & Tanggung Jawab Akun',
      paragraphs: [
        'SAKURA beroperasi dengan kebijakan invite-only tanpa pendaftaran publik. Akses hanya diberikan kepada:',
      ],
      bullets: [
        'Staf resmi Sakamoto Center JMC Kopo TKI dan Kota Baru Parahyangan (Super Admin, Owner, Admin Cabang, dan Guru).',
        'Orang tua atau wali sah dari siswa yang terdaftar di cabang Sakamoto Center.',
      ],
    },
    {
      id: 'penggunaan-wajar',
      heading: '3. Keamanan Kredensial & Penggunaan yang Wajar',
      paragraphs: [
        'Pengguna bertanggung jawab menjaga kerahasiaan akses akun Google dan OTP WhatsApp. Pengguna dilarang:',
      ],
      bullets: [
        'Mencoba mengakses akun, cabang, atau data siswa di luar kewenangan yang diberikan.',
        'Melakukan scraping, rekayasa balik, atau mengganggu keamanan portal dan API SAKURA.',
        'Menyebarluaskan materi kurikulum Sakamoto atau dokumen internal tanpa izin tertulis.',
      ],
    },
    {
      id: 'kebijakan-akademik',
      heading: '4. Rekam Akademik & Aturan Operasional Cabang',
      paragraphs: [
        'Jadwal kelas, kapasitas slot, kuota reschedule, ketentuan cuti, jatuh tempo tagihan, kupon sertifikat, serta aturan mutasi antar cabang mengikuti kebijakan resmi pendaftaran Sakamoto Center.',
        'Apabila terdapat klarifikasi terkait catatan kehadiran atau hasil EHB, silakan hubungi admin cabang atau email ke admin@sakuracenter.id.',
      ],
    },
    {
      id: 'hki',
      heading: '5. Hak Kekayaan Intelektual',
      paragraphs: [
        'Antarmuka, perangkat lunak, merek, dan identitas visual SAKURA adalah milik Sakamoto Center. Kurikulum metode matematika Jepang Sakamoto tetap menjadi kekayaan intelektual Sakamoto Indonesia dan pemberi lisensinya.',
      ],
    },
    {
      id: 'privasi',
      heading: '6. Privasi',
      paragraphs: [
        'Penggunaan SAKURA, termasuk Login Google, tunduk pada Kebijakan Privasi di https://www.sakuracenter.id/privacy dan https://www.sakuracenter.id/id/privacy.',
      ],
    },
    {
      id: 'ketersediaan',
      heading: '7. Ketersediaan Layanan',
      paragraphs: [
        'Kami berupaya menjaga ketersediaan dan akurasi layanan secara berkelanjutan, namun pemeliharaan sistem atau gangguan layanan pihak ketiga (seperti Google OAuth, WhatsApp, atau infrastruktur cloud) dapat memengaruhi akses sementara.',
      ],
    },
    {
      id: 'hukum-dan-kontak',
      heading: '8. Penghentian Akses, Hukum yang Berlaku & Kontak',
      paragraphs: [
        'Kami berhak menonaktifkan akun apabila terjadi pelanggaran ketentuan atau berakhirnya hubungan keanggotaan/kepegawaian. Seluruh ketentuan ini tunduk pada hukum Republik Indonesia.',
        'Pertanyaan terkait Syarat & Ketentuan Layanan dapat dikirimkan ke admin@sakuracenter.id.',
      ],
    },
  ],
};

export function getPrivacyPolicy(locale: Locale): LegalDocument {
  return locale === 'id' ? PRIVACY_ID : PRIVACY_EN;
}

export function getTermsOfService(locale: Locale): LegalDocument {
  return locale === 'id' ? TERMS_ID : TERMS_EN;
}
