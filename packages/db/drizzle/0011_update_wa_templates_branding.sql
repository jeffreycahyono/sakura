-- Migration: 0011_update_wa_templates_branding.sql
-- Purpose: Ensure global default WhatsApp chat templates include the full SAKURA branding expansion.

UPDATE whatsapp_templates
SET body = E'Halo {{parent_name}},\n\nSelamat datang di Portal Orang Tua SAKURA ({{branch_name}})!\n*SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center*\n\nKini Anda dapat memantau perkembangan belajar, jadwal, dan rapor {{student_names}} melalui tautan berikut:\n\n{{portal_url}}\n\nCara masuk:\n• Pilih "Masuk dengan WhatsApp OTP" menggunakan nomor {{phone_whatsapp}}\n• Atau pilih "Masuk dengan Google (Gmail)" apabila email Anda sudah terdaftar.\n\nJika ada kendala, silakan balas pesan ini atau hubungi Admin cabang ({{admin_phone}}). Terima kasih!',
    updated_at = NOW()
WHERE branch_id IS NULL
  AND code = 'PARENT_PORTAL_INVITE';

UPDATE whatsapp_templates
SET body = E'Hello {{parent_name}},\n\nWelcome to the SAKURA Parent Portal ({{branch_name}})!\n*SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center*\n\nYou can now track {{student_names}}''s learning progress, schedule, and monthly reports here:\n\n{{portal_url}}\n\nHow to sign in:\n• Choose "Sign in with WhatsApp OTP" using {{phone_whatsapp}}\n• Or choose "Sign in with Google (Gmail)" if your email is registered.\n\nIf you need help, simply reply to this message or contact our branch admin ({{admin_phone}}). Thank you!',
    updated_at = NOW()
WHERE branch_id IS NULL
  AND code = 'PARENT_PORTAL_INVITE_EN';

UPDATE whatsapp_templates
SET body = E'Kode OTP login SAKURA ({{branch_name}}) Anda adalah: *{{otp_code}}*\n\nBerlaku selama {{ttl_minutes}} menit. Demi keamanan, jangan bagikan kode ini kepada siapa pun.\n\n— SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center',
    updated_at = NOW()
WHERE branch_id IS NULL
  AND code = 'WA_OTP_LOGIN';

UPDATE whatsapp_templates
SET body = E'Halo {{parent_name}},\n\nSilakan ketuk tautan aman berikut untuk masuk ke Portal Orang Tua SAKURA ({{branch_name}}) tanpa perlu kode OTP:\n\n{{magic_url}}\n\nTautan berlaku {{ttl_minutes}} menit dan hanya bisa dipakai 1 kali. Demi keamanan, jangan teruskan pesan ini kepada orang lain.\n\n— SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center',
    updated_at = NOW()
WHERE branch_id IS NULL
  AND code = 'WA_MAGIC_LOGIN_LINK';

UPDATE whatsapp_templates
SET body = E'Hello {{parent_name}},\n\nTap the secure link below to sign in to the SAKURA Parent Portal ({{branch_name}}) without an OTP code:\n\n{{magic_url}}\n\nThis link expires in {{ttl_minutes}} minutes and can only be used once. For your security, please do not forward this message.\n\n— SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center',
    updated_at = NOW()
WHERE branch_id IS NULL
  AND code = 'WA_MAGIC_LOGIN_LINK_EN';

UPDATE whatsapp_templates
SET body = E'Halo {{parent_name}},\n\nInformasi dari {{branch_name}}:\n{{custom_note}}\n\nTerima kasih atas kerja samanya.\n\n— SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center',
    updated_at = NOW()
WHERE branch_id IS NULL
  AND code = 'GENERAL_NOTICE';
