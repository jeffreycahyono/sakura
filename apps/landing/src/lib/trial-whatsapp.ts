import { SITE_CONFIG, type Locale } from './site-config';

export type StudentLevel = 'TK' | 'SD' | 'SMP';

export interface TrialBranchTarget {
  readonly name: string;
  readonly whatsappNumber: string;
}

export interface TrialFormInput {
  readonly parentName: string;
  readonly studentName: string;
  readonly level: StudentLevel;
  readonly parentPhone: string;
}

export function normalizeWhatsappNumber(input: string): string {
  return input.replace(/\D+/g, '');
}

export function buildTrialWhatsAppUrl(
  branch: TrialBranchTarget,
  form: TrialFormInput,
  locale: Locale,
): string {
  const digits = normalizeWhatsappNumber(branch.whatsappNumber);
  const parentName = form.parentName.trim();
  const studentName = form.studentName.trim();
  const parentPhone = form.parentPhone.trim();

  if (!digits) {
    throw new Error('Branch WhatsApp number is required.');
  }
  if (!parentName || !studentName || !parentPhone) {
    throw new Error('All trial registration fields are required.');
  }

  const message =
    locale === 'en'
      ? [
          `Hello, I would like to register for a Free Trial at ${branch.name}:`,
          `- Parent/Guardian Name: ${parentName}`,
          `- Student Name: ${studentName}`,
          `- Level: ${form.level}`,
          `- Phone / WhatsApp: ${parentPhone}`,
          '',
          'Thank you!',
          '',
          `— ${SITE_CONFIG.fullBranding}`,
        ].join('\n')
      : [
          `Halo, saya ingin mendaftar Coba Gratis di ${branch.name}:`,
          `- Nama Orangtua/Wali: ${parentName}`,
          `- Nama Anak: ${studentName}`,
          `- Tingkat/Kelas: ${form.level}`,
          `- No. HP / WhatsApp: ${parentPhone}`,
          '',
          'Terima kasih!',
          '',
          `— ${SITE_CONFIG.fullBranding}`,
        ].join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
