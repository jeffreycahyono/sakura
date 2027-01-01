import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

export type AppLanguage = 'ID' | 'EN';
const STORAGE_KEY = 'sakura.parents.lang';

const DICTIONARY = {
  ID: {
    brandSubtitle:
      'SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center',
    loginHeading: 'Selamat Datang, Bapak/Ibu',
    loginSubheading: 'Pilih cara paling mudah untuk masuk dan memantau belajar anak.',
    waMagicButton: 'Masuk Langsung lewat WhatsApp',
    waMagicHint: 'Kirim 1 pesan ke WA Admin — langsung dapat tautan masuk tanpa ketik kode.',
    pickBranchTitle: 'Pilih Cabang Anak Anda',
    pickBranchHint: 'Kami akan membuka WhatsApp menuju Admin cabang pilihan Anda.',
    googleButton: 'Masuk dengan Google (Gmail)',
    orDivider: 'atau',
    otpToggle: 'Masuk pakai kode 6 digit (OTP)',
    otpPhoneLabel: 'Nomor WhatsApp Terdaftar',
    otpPhoneHint: 'Contoh: 0812-3456-7890',
    otpSendButton: 'Kirim Kode 6 Digit',
    otpSending: 'Mengirim...',
    otpCodeLabel: 'Masukkan Kode 6 Digit dari WhatsApp',
    otpVerifyButton: 'Masuk Sekarang',
    otpVerifying: 'Memeriksa...',
    otpResendIn: 'Kirim ulang dalam',
    otpResendButton: 'Kirim Ulang Kode',
    otpChangePhone: 'Ganti Nomor',
    otpSentNotice: 'Jika nomor terdaftar, kode 6 digit telah dikirim ke WhatsApp Anda.',
    googleNotLinkedInfo:
      'Email Google ini belum terhubung ke akun Sakamoto. Silakan masuk lewat WhatsApp dulu, lalu Anda bisa menghubungkannya dengan 1 ketukan.',
    needHelpNote: 'Mengalami kesulitan masuk? Hubungi Admin cabang Anda melalui WhatsApp.',
    magicVerifyingTitle: 'Sedang membuka akun Anda...',
    magicVerifyingDesc: 'Mohon tunggu sebentar, tautan masuk Anda sedang diperiksa.',
    magicInvalidTitle: 'Tautan masuk sudah tidak berlaku',
    magicInvalidDesc:
      'Tautan hanya berlaku 10 menit dan hanya bisa dipakai 1 kali. Silakan kirim pesan LOGIN lagi ke WhatsApp Admin cabang untuk tautan baru.',
    magicBackToLogin: 'Kembali ke Halaman Masuk',
    navHome: 'Beranda',
    navNotifications: 'Notifikasi',
    navProfile: 'Profil',
    greetingMorning: 'Selamat pagi',
    greetingAfternoon: 'Selamat siang',
    greetingEvening: 'Selamat sore',
    greetingNight: 'Selamat malam',
    chooseChild: 'Pilih Anak',
    primaryTeacher: 'Guru Pembimbing',
    noTeacherYet: 'Belum ditetapkan',
    sessionBalance: 'Saldo Sesi',
    rewardPoints: 'Poin Hadiah',
    schoolGrade: 'Sekolah',
    noChildrenTitle: 'Belum ada data anak tertaut',
    noChildrenDesc: 'Silakan hubungi Admin cabang agar profil anak ditautkan ke akun Anda.',
    upcomingScheduleTitle: 'Jadwal Belajar Mingguan',
    upcomingScheduleDesc: 'Ringkasan jadwal kelas & pengajuan ganti jadwal segera hadir.',
    upcomingReportTitle: 'Rapor Bulanan PDF',
    upcomingReportDesc: 'Lihat & unduh rapor belajar bulanan anak segera setelah terbit.',
    installTitle: 'Pasang di Layar Utama HP',
    installDesc: 'Akses lebih cepat seperti aplikasi biasa, tanpa perlu buka browser.',
    installButton: 'Pasang Sekarang',
    installDismiss: 'Nanti Saja',
    installIosStep1: 'Ketuk tombol Bagikan (ikon kotak dengan panah ke atas) di bawah layar.',
    installIosStep2: 'Geser ke bawah lalu pilih "Tambah ke Layar Utama".',
    googlePromptTitle: 'Masuk lebih cepat lain kali?',
    googlePromptDesc:
      'Hubungkan akun Google di HP ini agar kunjungan berikutnya cukup 1 ketukan tanpa buka WhatsApp.',
    googlePromptLinkButton: 'Hubungkan Akun Google',
    googlePromptLater: 'Nanti Saja',
    notificationsTitle: 'Notifikasi',
    notificationsSubtitle: 'Pengingat jadwal, rapor terbit, dan info penting cabang.',
    pushCardTitle: 'Notifikasi Pengingat di HP',
    pushEnabledDesc: 'Notifikasi aktif di perangkat ini. Anda akan menerima pengingat penting.',
    pushDisabledDesc:
      'Aktifkan agar tidak ketinggalan pengingat jadwal belajar dan rapor bulanan baru.',
    pushEnableButton: 'Aktifkan Notifikasi',
    pushTestButton: 'Kirim Notifikasi Uji Coba',
    pushDisableButton: 'Matikan Notifikasi',
    pushIosNeedInstall:
      'Untuk mengaktifkan notifikasi di iPhone/iPad, silakan pasang aplikasi ini ke Layar Utama terlebih dahulu.',
    pushBlockedDesc:
      'Izin notifikasi sedang diblokir di browser. Buka pengaturan situs untuk mengizinkannya kembali.',
    pushUnavailableDesc: 'Layanan notifikasi belum aktif di server saat ini.',
    notificationsEmptyTitle: 'Belum ada pemberitahuan baru',
    notificationsEmptyDesc:
      'Saat jadwal berubah, rapor terbit, atau tagihan tiba, kabarnya akan tampil rapi di sini.',
    profileTitle: 'Profil Keluarga',
    linkedAccountsTitle: 'Akun Tertaut',
    waVerifiedLabel: 'WhatsApp Terverifikasi',
    googleLinkedLabel: 'Akun Google Tertaut',
    googleNotLinkedLabel: 'Belum Terhubung',
    googleLinkNowButton: 'Hubungkan Akun Google',
    googleImpersonationNote: 'Penautan akun dinonaktifkan selama Mode Login Sebagai.',
    coGuardiansTitle: 'Wali Lain di Keluarga',
    languageTitle: 'Bahasa Aplikasi',
    logoutButton: 'Keluar dari Akun',
    logoutConfirmTitle: 'Keluar dari Sakamoto Parent?',
    logoutConfirmDesc: 'Anda perlu masuk kembali lewat WhatsApp atau Google untuk melihat progres anak.',
    cancel: 'Batal',
    confirmLogout: 'Ya, Keluar',
    retry: 'Coba Lagi',
    impersonationLabel: 'Mode Admin (Login Sebagai):',
    impersonationBack: 'Kembali ke Admin',
    staffRedirectTitle: 'Ini adalah Portal Orang Tua',
    staffRedirectDesc: 'Akun Anda adalah akun staf. Gunakan Dashboard Admin untuk bekerja.',
    staffRedirectButton: 'Buka Dashboard Admin',
    statusActive: 'Aktif',
    statusOnLeave: 'Cuti',
    statusInactive: 'Nonaktif',
    statusGraduated: 'Lulus',
  },
  EN: {
    brandSubtitle:
      'SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center',
    loginHeading: 'Welcome, Parent',
    loginSubheading: 'Choose the easiest way to sign in and follow your child’s learning.',
    waMagicButton: 'Sign In Directly via WhatsApp',
    waMagicHint: 'Send 1 message to our branch Admin — receive a tap-to-open link, no code needed.',
    pickBranchTitle: 'Choose Your Child’s Branch',
    pickBranchHint: 'We will open WhatsApp directly to your selected branch Admin.',
    googleButton: 'Continue with Google (Gmail)',
    orDivider: 'or',
    otpToggle: 'Sign in with a 6-digit code (OTP)',
    otpPhoneLabel: 'Registered WhatsApp Number',
    otpPhoneHint: 'Example: 0812-3456-7890',
    otpSendButton: 'Send 6-Digit Code',
    otpSending: 'Sending...',
    otpCodeLabel: 'Enter the 6-Digit Code from WhatsApp',
    otpVerifyButton: 'Sign In Now',
    otpVerifying: 'Checking...',
    otpResendIn: 'Resend in',
    otpResendButton: 'Resend Code',
    otpChangePhone: 'Change Number',
    otpSentNotice: 'If your number is registered, a 6-digit code has been sent to WhatsApp.',
    googleNotLinkedInfo:
      'This Google email is not linked yet. Please sign in via WhatsApp first, then link it in 1 tap.',
    needHelpNote: 'Having trouble signing in? Please reach out to your branch Admin on WhatsApp.',
    magicVerifyingTitle: 'Signing you in...',
    magicVerifyingDesc: 'Please wait a moment while we verify your one-time sign-in link.',
    magicInvalidTitle: 'This sign-in link has expired',
    magicInvalidDesc:
      'Links stay valid for 10 minutes and can only be used once. Send LOGIN to your branch Admin on WhatsApp for a fresh link.',
    magicBackToLogin: 'Back to Sign In',
    navHome: 'Home',
    navNotifications: 'Alerts',
    navProfile: 'Profile',
    greetingMorning: 'Good morning',
    greetingAfternoon: 'Good afternoon',
    greetingEvening: 'Good afternoon',
    greetingNight: 'Good evening',
    chooseChild: 'Choose Child',
    primaryTeacher: 'Primary Teacher',
    noTeacherYet: 'Not assigned yet',
    sessionBalance: 'Session Credits',
    rewardPoints: 'Reward Points',
    schoolGrade: 'School',
    noChildrenTitle: 'No child profiles linked yet',
    noChildrenDesc: 'Please contact your branch Admin to link your child’s profile.',
    upcomingScheduleTitle: 'Weekly Class Schedule',
    upcomingScheduleDesc: 'Class timetable & reschedule requests are coming soon.',
    upcomingReportTitle: 'Monthly PDF Report',
    upcomingReportDesc: 'View & download your child’s monthly report once published.',
    installTitle: 'Add to Home Screen',
    installDesc: 'Open faster like a regular app, right from your phone’s home screen.',
    installButton: 'Install Now',
    installDismiss: 'Not Now',
    installIosStep1: 'Tap the Share button (square with arrow pointing up) at the bottom.',
    installIosStep2: 'Scroll down and choose "Add to Home Screen".',
    googlePromptTitle: 'Sign in faster next time?',
    googlePromptDesc:
      'Link your Google account on this phone so future visits take just 1 tap without opening WhatsApp.',
    googlePromptLinkButton: 'Link Google Account',
    googlePromptLater: 'Maybe Later',
    notificationsTitle: 'Notifications',
    notificationsSubtitle: 'Class reminders, new reports, and branch updates.',
    pushCardTitle: 'Phone Reminder Alerts',
    pushEnabledDesc: 'Alerts are turned on for this device.',
    pushDisabledDesc:
      'Turn on alerts so you never miss class reminders or new monthly reports.',
    pushEnableButton: 'Turn On Alerts',
    pushTestButton: 'Send Test Alert',
    pushDisableButton: 'Turn Off Alerts',
    pushIosNeedInstall:
      'To turn on alerts on iPhone/iPad, please add this app to your Home Screen first.',
    pushBlockedDesc:
      'Notifications are blocked in your browser settings. Please allow them in Site Settings.',
    pushUnavailableDesc: 'Push notification service is not enabled on the server yet.',
    notificationsEmptyTitle: 'No updates yet',
    notificationsEmptyDesc:
      'When schedules change, reports are published, or reminders arrive, they will show up here.',
    profileTitle: 'Family Profile',
    linkedAccountsTitle: 'Linked Accounts',
    waVerifiedLabel: 'WhatsApp Verified',
    googleLinkedLabel: 'Google Account Linked',
    googleNotLinkedLabel: 'Not Linked',
    googleLinkNowButton: 'Link Google Account',
    googleImpersonationNote: 'Account linking is disabled during Admin view mode.',
    coGuardiansTitle: 'Other Family Guardians',
    languageTitle: 'App Language',
    logoutButton: 'Sign Out',
    logoutConfirmTitle: 'Sign out of Sakamoto Parent?',
    logoutConfirmDesc: 'You will need to sign in again with WhatsApp or Google next time.',
    cancel: 'Cancel',
    confirmLogout: 'Yes, Sign Out',
    retry: 'Try Again',
    impersonationLabel: 'Admin View (Login As):',
    impersonationBack: 'Back to Admin',
    staffRedirectTitle: 'This is the Parent Portal',
    staffRedirectDesc: 'Your account is a staff account. Please use the Admin Dashboard.',
    staffRedirectButton: 'Open Admin Dashboard',
    statusActive: 'Active',
    statusOnLeave: 'On Leave',
    statusInactive: 'Inactive',
    statusGraduated: 'Graduated',
  },
} as const;

export type TranslationDict = (typeof DICTIONARY)['ID'];
export type TranslationKey = keyof TranslationDict;

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readStoredLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'ID';
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === 'EN' ? 'EN' : 'ID';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>(readStoredLanguage);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, lang);
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => DICTIONARY[language][key],
    [language],
  );

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: 'ID',
      setLanguage: () => undefined,
      t: (key) => DICTIONARY.ID[key],
    };
  }
  return ctx;
}
