import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Sparkles, XCircle } from 'lucide-react';
import {
  BOOK_LANGUAGES,
  CLASS_TYPES,
  FORMAL_SCHOOL_GRADES,
  PARENT_RELATIONSHIPS,
  SCHOOL_LEVELS,
  STUDENT_GENDERS,
  STUDENT_STATUSES,
  type BookLanguage,
  type ClassType,
  type CurriculumGradeDto,
  type ParentDto,
  type ParentRelationship,
  type SchoolLevel,
  type StudentGender,
  type StudentStatus,
  type SyncParentMemberDraft,
  type SyncPreviewRow,
  type SyncRowOverride,
  type UserDto,
} from '@sakura/shared';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  Switch,
} from '@sakura/ui';

interface SyncRowEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: SyncPreviewRow | null;
  grades: CurriculumGradeDto[];
  teachers: UserDto[];
  existingParents: ParentDto[];
  onSaveOverride: (rowNumber: number, override: SyncRowOverride) => void;
}

export function SyncRowEditDialog({
  open,
  onOpenChange,
  row,
  grades,
  teachers,
  existingParents,
  onSaveOverride,
}: SyncRowEditDialogProps) {
  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [nis, setNis] = useState('');
  const [gender, setGender] = useState<StudentGender | ''>('');
  const [schoolLevel, setSchoolLevel] = useState<SchoolLevel>('SD');
  const [formalSchoolGrade, setFormalSchoolGrade] = useState('Grade 1');
  const [activeSakamotoGradeId, setActiveSakamotoGradeId] = useState('');
  const [bookLanguage, setBookLanguage] = useState<BookLanguage>('ID');
  const [classType, setClassType] = useState<ClassType>('REGULAR');
  const [status, setStatus] = useState<StudentStatus>('ACTIVE');
  const [birthDate, setBirthDate] = useState('');
  const [joinedDate, setJoinedDate] = useState('');
  const [primaryTeacherId, setPrimaryTeacherId] = useState('');
  const [address, setAddress] = useState('');
  const [phoneSecondary, setPhoneSecondary] = useState('');

  const [parentMode, setParentMode] = useState<'NEW' | 'LINK'>('NEW');
  const [existingParentId, setExistingParentId] = useState('');
  const [parentFullName, setParentFullName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentRel, setParentRel] = useState<ParentRelationship>('GUARDIAN');
  const [keepExistingParentContact, setKeepExistingParentContact] = useState(false);

  const [secondMemberEnabled, setSecondMemberEnabled] = useState(false);
  const [secondFullName, setSecondFullName] = useState('');
  const [secondPhone, setSecondPhone] = useState('');
  const [secondRel, setSecondRel] = useState<ParentRelationship>('FATHER');

  useEffect(() => {
    if (!row || !open) return;
    const d = row.draft;
    setFullName(d.fullName);
    setNickname(d.nickname ?? '');
    setNis(d.nis ?? '');
    setGender(d.gender ?? '');
    setSchoolLevel(d.schoolLevel ?? 'SD');
    setFormalSchoolGrade(d.formalSchoolGrade ?? 'Grade 1');
    setActiveSakamotoGradeId(d.activeSakamotoGradeId ?? grades[0]?.id ?? '');
    setBookLanguage(d.bookLanguage ?? (d.schoolLevel === 'TK' ? 'BILINGUAL' : 'ID'));
    setClassType(d.classType);
    setStatus(d.status);
    setBirthDate(d.birthDate ?? '');
    setJoinedDate(d.joinedDate ?? '');
    setPrimaryTeacherId(d.primaryTeacherId ?? '');
    setAddress(d.address ?? '');
    setPhoneSecondary(d.phoneSecondary ?? '');

    if (d.existingParentId && row.action === 'CREATE') {
      setParentMode('LINK');
      setExistingParentId(d.existingParentId);
    } else {
      setParentMode('NEW');
      setExistingParentId(d.existingParentId ?? '');
    }

    const p1 = d.parentMembers[0];
    setParentFullName(p1?.fullName ?? '');
    setParentPhone(p1?.phoneWhatsapp ?? '');
    setParentEmail(p1?.email ?? '');
    setParentRel(p1?.relationship ?? 'GUARDIAN');
    setKeepExistingParentContact(false);

    const p2 = d.parentMembers[1];
    if (p2) {
      setSecondMemberEnabled(true);
      setSecondFullName(p2.fullName);
      setSecondPhone(p2.phoneWhatsapp ?? '');
      setSecondRel(p2.relationship);
    } else {
      setSecondMemberEnabled(false);
      setSecondFullName('');
      setSecondPhone('');
      setSecondRel('FATHER');
    }
  }, [row, open, grades]);

  if (!row) return null;

  const hasActiveLoginConflict = row.confirmations.some(
    (c) => c.code === 'ACTIVE_PARENT_LOGIN_CONTACT_CHANGE',
  );

  const availableFormalGrades =
    schoolLevel === 'TK'
      ? (['TK'] as const)
      : schoolLevel === 'SD'
        ? FORMAL_SCHOOL_GRADES.filter((g) => /^Grade [1-6]$/.test(g))
        : FORMAL_SCHOOL_GRADES.filter((g) => /^Grade [7-9]$/.test(g));

  const handleSave = () => {
    const members: SyncParentMemberDraft[] = [];
    if (parentMode === 'NEW' && !keepExistingParentContact) {
      members.push({
        fullName: parentFullName.trim(),
        phoneWhatsapp: parentPhone.trim() || null,
        email: parentEmail.trim() || null,
        relationship: parentRel,
        isPrimaryContact: true,
        receiveWaNotifications: true,
      });
      if (secondMemberEnabled && secondFullName.trim() && secondPhone.trim()) {
        members.push({
          fullName: secondFullName.trim(),
          phoneWhatsapp: secondPhone.trim(),
          email: null,
          relationship: secondRel,
          isPrimaryContact: false,
          receiveWaNotifications: true,
        });
      }
    }

    const override: SyncRowOverride = {
      fullName: fullName.trim(),
      nickname: nickname.trim() || null,
      nis: nis.trim() || null,
      gender: gender || null,
      schoolLevel,
      formalSchoolGrade,
      activeSakamotoGradeId: activeSakamotoGradeId || undefined,
      bookLanguage,
      classType,
      status,
      birthDate: birthDate.trim() || null,
      joinedDate: joinedDate.trim() || null,
      primaryTeacherId: primaryTeacherId || null,
      address: address.trim() || null,
      phoneSecondary: phoneSecondary.trim() || null,
      ...(row.action === 'CREATE' && parentMode === 'LINK' && existingParentId
        ? { existingParentId }
        : { existingParentId: null }),
      ...(members.length > 0 ? { parentMembers: members } : {}),
      ...(hasActiveLoginConflict ? { keepExistingParentContact } : {}),
    };

    onSaveOverride(row.rowNumber, override);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Perbaiki Baris #{row.rowNumber}: {row.draft.fullName || 'Siswa Tanpa Nama'}</DialogTitle>
          <DialogDescription>
            Perbaiki field yang gagal validasi atau ubah data sebelum disimpan. Setelah disimpan, sistem akan memvalidasi ulang baris ini.
          </DialogDescription>
        </DialogHeader>

        {/* Issues & Auto-fixes Summary */}
        <div className="space-y-2">
          {row.errors.map((err, i) => (
            <div
              key={`${err.code}-${i}`}
              className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-[var(--destructive)]/30 bg-[var(--destructive)]/10 p-2.5 text-xs text-[var(--destructive)]"
            >
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <div className="font-semibold">{err.message}</div>
                {err.fixableHint && <div className="mt-0.5 opacity-90">{err.fixableHint}</div>}
              </div>
            </div>
          ))}
          {row.confirmations.map((c, i) => (
            <div
              key={`${c.code}-${i}`}
              className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-[var(--warning)]/40 bg-[var(--warning)]/10 p-2.5 text-xs text-[var(--foreground)]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]" />
              <div>
                <span className="font-semibold">Konfirmasi ({c.severity}):</span> {c.message}
              </div>
            </div>
          ))}
          {row.autoFixes.length > 0 && (
            <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/60 p-2.5 text-xs">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-[var(--foreground)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" />
                Perbaikan Otomatis ({row.autoFixes.length})
              </div>
              <ul className="space-y-1 text-[var(--muted-foreground)]">
                {row.autoFixes.map((fix, idx) => (
                  <li key={idx} className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={fix.source === 'AI' ? 'primary' : 'neutral'}>{fix.source}</Badge>
                    <span>{fix.reason}</span>
                    {fix.originalValue && (
                      <span className="font-mono text-[11px]">
                        ({fix.originalValue} → {fix.fixedValue ?? 'kosong'})
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Form Body */}
        <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="sync-edit-fullname">Nama Lengkap Siswa *</Label>
            <Input id="sync-edit-fullname" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sync-edit-nickname">Nama Panggilan</Label>
            <Input id="sync-edit-nickname" value={nickname} onChange={(e) => setNickname(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sync-edit-nis">NIS Sakamoto</Label>
            <Input id="sync-edit-nis" value={nis} onChange={(e) => setNis(e.target.value)} placeholder="Contoh: SS070280002" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sync-edit-level">Jenjang</Label>
            <Select
              id="sync-edit-level"
              value={schoolLevel}
              onChange={(e) => {
                const nextLevel = e.target.value as SchoolLevel;
                setSchoolLevel(nextLevel);
                if (nextLevel === 'TK') setFormalSchoolGrade('TK');
                else if (nextLevel === 'SD' && !/^Grade [1-6]$/.test(formalSchoolGrade)) {
                  setFormalSchoolGrade('Grade 1');
                } else if (nextLevel === 'SMP' && !/^Grade [7-9]$/.test(formalSchoolGrade)) {
                  setFormalSchoolGrade('Grade 7');
                }
                if (nextLevel !== 'TK' && bookLanguage === 'BILINGUAL') {
                  setBookLanguage('ID');
                }
              }}
            >
              {SCHOOL_LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sync-edit-formal-grade">Kelas Sekolah Formal</Label>
            <Select
              id="sync-edit-formal-grade"
              value={formalSchoolGrade}
              onChange={(e) => setFormalSchoolGrade(e.target.value)}
            >
              {availableFormalGrades.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sync-edit-sakamoto-grade">Tingkat Kurikulum Sakamoto</Label>
            <Select
              id="sync-edit-sakamoto-grade"
              value={activeSakamotoGradeId}
              onChange={(e) => setActiveSakamotoGradeId(e.target.value)}
            >
              {grades.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.code})
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sync-edit-lang">Versi Bahasa Buku</Label>
            <Select
              id="sync-edit-lang"
              value={bookLanguage}
              onChange={(e) => setBookLanguage(e.target.value as BookLanguage)}
            >
              {BOOK_LANGUAGES.map((l) => (
                <option key={l} value={l} disabled={schoolLevel !== 'TK' && l === 'BILINGUAL'}>
                  {l}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sync-edit-gender">Jenis Kelamin</Label>
            <Select
              id="sync-edit-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as StudentGender | '')}
            >
              <option value="">Kosong</option>
              {STUDENT_GENDERS.map((g) => (
                <option key={g} value={g}>{g === 'L' ? 'Laki-laki (L)' : 'Perempuan (P)'}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sync-edit-status">Status</Label>
            <Select
              id="sync-edit-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as StudentStatus)}
            >
              {STUDENT_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sync-edit-class-type">Tipe Kelas</Label>
            <Select
              id="sync-edit-class-type"
              value={classType}
              onChange={(e) => setClassType(e.target.value as ClassType)}
            >
              {CLASS_TYPES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sync-edit-teacher">Guru Pembimbing Utama</Label>
            <Select
              id="sync-edit-teacher"
              value={primaryTeacherId}
              onChange={(e) => setPrimaryTeacherId(e.target.value)}
            >
              <option value="">Belum ditetapkan</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nickname ?? t.fullName}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sync-edit-birth">Tanggal Lahir (YYYY-MM-DD)</Label>
            <Input
              id="sync-edit-birth"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sync-edit-joined">Tanggal Masuk (YYYY-MM-DD)</Label>
            <Input
              id="sync-edit-joined"
              type="date"
              value={joinedDate}
              onChange={(e) => setJoinedDate(e.target.value)}
            />
          </div>

          {/* Parent / Household Section */}
          <div className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border)] p-3 sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold text-[var(--foreground)]">Orang Tua / Keluarga</div>
              {row.action === 'CREATE' && (
                <div className="flex items-center gap-2 text-xs">
                  <Button
                    type="button"
                    size="sm"
                    variant={parentMode === 'NEW' ? 'primary' : 'secondary'}
                    onClick={() => setParentMode('NEW')}
                  >
                    Wali Baru
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={parentMode === 'LINK' ? 'primary' : 'secondary'}
                    onClick={() => setParentMode('LINK')}
                  >
                    Tautkan Keluarga Terdaftar
                  </Button>
                </div>
              )}
            </div>

            {hasActiveLoginConflict && (
              <div className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] bg-[var(--warning)]/15 p-2.5 text-xs">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]" />
                  <span>Pertahankan nomor WA & email akun SAKURA yang sedang aktif agar akses login wali tidak terputus.</span>
                </div>
                <Switch
                  checked={keepExistingParentContact}
                  onCheckedChange={setKeepExistingParentContact}
                  aria-label="Pertahankan kontak akun SAKURA"
                />
              </div>
            )}

            {parentMode === 'LINK' && row.action === 'CREATE' ? (
              <div className="space-y-1.5">
                <Label htmlFor="sync-edit-existing-parent">Pilih Keluarga Terdaftar</Label>
                <Select
                  id="sync-edit-existing-parent"
                  value={existingParentId}
                  onChange={(e) => setExistingParentId(e.target.value)}
                >
                  <option value="">-- Pilih keluarga --</option>
                  {existingParents.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName} ({p.primaryMember?.phoneWhatsapp ?? '-'}) — {p.childrenCount} anak
                    </option>
                  ))}
                </Select>
              </div>
            ) : !keepExistingParentContact ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="sync-edit-parent-name">Nama Wali Utama</Label>
                  <Input
                    id="sync-edit-parent-name"
                    value={parentFullName}
                    onChange={(e) => setParentFullName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sync-edit-parent-phone">No. WhatsApp Utama</Label>
                  <Input
                    id="sync-edit-parent-phone"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    placeholder="081234567890 atau +62812..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sync-edit-parent-email">Email Wali (Opsional)</Label>
                  <Input
                    id="sync-edit-parent-email"
                    type="email"
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sync-edit-parent-rel">Hubungan</Label>
                  <Select
                    id="sync-edit-parent-rel"
                    value={parentRel}
                    onChange={(e) => setParentRel(e.target.value as ParentRelationship)}
                  >
                    {PARENT_RELATIONSHIPS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </Select>
                </div>

                <div className="flex items-center justify-between pt-1 sm:col-span-2">
                  <span className="text-xs font-medium text-[var(--muted-foreground)]">
                    Tambahkan Akun Wali Kedua (Ayah/Ibu/Wali)
                  </span>
                  <Switch
                    checked={secondMemberEnabled}
                    onCheckedChange={setSecondMemberEnabled}
                    aria-label="Aktifkan akun wali kedua"
                  />
                </div>

                {secondMemberEnabled && (
                  <>
                    <div className="space-y-1.5">
                      <Label htmlFor="sync-edit-p2-name">Nama Wali Kedua</Label>
                      <Input
                        id="sync-edit-p2-name"
                        value={secondFullName}
                        onChange={(e) => setSecondFullName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="sync-edit-p2-phone">No. WhatsApp Wali Kedua</Label>
                      <Input
                        id="sync-edit-p2-phone"
                        value={secondPhone}
                        onChange={(e) => setSecondPhone(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="sync-edit-p2-rel">Hubungan Wali Kedua</Label>
                      <Select
                        id="sync-edit-p2-rel"
                        value={secondRel}
                        onChange={(e) => setSecondRel(e.target.value as ParentRelationship)}
                      >
                        {PARENT_RELATIONSHIPS.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </Select>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-[var(--success)]">
                <CheckCircle2 className="h-4 w-4" />
                Kontak akun login wali SAKURA yang sudah ada akan dipertahankan tanpa perubahan.
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="sync-edit-phone2">No. Darurat Lain (Non-login)</Label>
                <Input
                  id="sync-edit-phone2"
                  value={phoneSecondary}
                  onChange={(e) => setPhoneSecondary(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sync-edit-address">Alamat</Label>
                <Input
                  id="sync-edit-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-3">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={handleSave}>
            Simpan &amp; Validasi Ulang
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
