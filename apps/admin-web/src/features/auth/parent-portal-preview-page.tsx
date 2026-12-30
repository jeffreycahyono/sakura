import { BookOpenCheck, FileText, Gift, ShieldCheck } from 'lucide-react';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, PageHeader } from '@sakura/ui';
import { formatWhatsappDisplay } from '../organization/view-models';
import { useAuth } from './auth-context';

export function ParentPortalPreviewPage() {
  const { effectiveUser, impersonation } = useAuth();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pratinjau Portal Orang Tua"
        description={
          impersonation
            ? `Anda sedang melihat tampilan sebagai Wali Murid: ${effectiveUser?.fullName ?? '—'}.`
            : 'Portal Orang Tua Sakamoto Center.'
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
            Profil Wali Murid Aktif
          </CardTitle>
          <CardDescription>
            Data anak, progres buku, jadwal sesi, invoice, dan rapor bulanan akan ditampilkan
            otomatis setelah Domain 2–6 aktif.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div>
            <div className="text-xs text-[var(--muted-foreground)]">Nama Wali</div>
            <div className="font-semibold">{effectiveUser?.fullName ?? '—'}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--muted-foreground)]">Cabang Terdaftar</div>
            <div className="mt-0.5">
              {effectiveUser?.branchCode ? (
                <Badge variant="outline">
                  {effectiveUser.branchCode} — {effectiveUser.branchName ?? ''}
                </Badge>
              ) : (
                '—'
              )}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--muted-foreground)]">Kontak WhatsApp / Email</div>
            <div className="tabular-nums font-medium">
              {formatWhatsappDisplay(effectiveUser?.phoneWhatsapp)}
            </div>
            {effectiveUser?.email && (
              <div className="text-xs text-[var(--muted-foreground)]">{effectiveUser.email}</div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="border-dashed">
          <CardContent className="flex items-start gap-3 p-5">
            <BookOpenCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--muted-foreground)]" />
            <div>
              <div className="font-medium">Progres Buku &amp; EHB</div>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Menampilkan buku tuntas &amp; berjalan sesuai kebijakan cabang (skor angka atau
                predikat).
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-dashed">
          <CardContent className="flex items-start gap-3 p-5">
            <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[var(--muted-foreground)]" />
            <div>
              <div className="font-medium">Rapor Bulanan PDF (3 Halaman)</div>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Akses unduhan rapor dwibahasa (ID/EN) yang telah diterbitkan Guru Utama.
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-dashed">
          <CardContent className="flex items-start gap-3 p-5">
            <Gift className="mt-0.5 h-5 w-5 shrink-0 text-[var(--muted-foreground)]" />
            <div>
              <div className="font-medium">Saldo Sesi &amp; Poin Hadiah</div>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Ringkasan sisa kuota sesi, status kupon sertifikat, dan poin gamifikasi terpisah
                dari rapor.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
