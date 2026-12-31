import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BookOpen, Building2, CalendarCheck, DoorOpen, Users } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ErrorState,
  PageHeader,
  Skeleton,
} from '@sakura/ui';
import { sakuraApi } from '../../lib/api';
import { queryKeys } from '../../lib/query-keys';
import { extractErrorMessage, getSchoolLevelLabel } from '../organization/view-models';
import { SakamotoGradePill, StudentStatusBadge } from '../students/components/student-status-badge';
import { useAuth } from './auth-context';

export function TeacherHomePage() {
  const { effectiveUser } = useAuth();
  const branchId = effectiveUser?.branchId ?? null;

  const branchQuery = useQuery({
    queryKey: queryKeys.branches.detail(branchId ?? ''),
    queryFn: () => sakuraApi.branches.get(branchId!),
    enabled: branchId !== null,
  });

  const roomsQuery = useQuery({
    queryKey: queryKeys.rooms.byBranch(branchId ?? ''),
    queryFn: () => sakuraApi.rooms.listByBranch(branchId!),
    enabled: branchId !== null,
  });

  const myStudentsQuery = useQuery({
    queryKey: queryKeys.students.list({ onlyMyStudents: true, page: 1, pageSize: 10 }),
    queryFn: () => sakuraApi.students.list({ onlyMyStudents: true, page: 1, pageSize: 10 }),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Halo, ${effectiveUser?.nickname ?? effectiveUser?.fullName ?? 'Guru'}`}
        description="Ruang kerja Guru dengan isolasi cabang aktif. Kelola daftar siswa bimbingan utama atau buka Mode Backup untuk siswa satu cabang."
        action={
          <Button asChild>
            <Link to="/students">
              Buka Siswa Cabang
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        }
      />

      {/* Primary Students List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-[var(--primary)]" />
              Siswa Bimbingan Utama Saya
            </CardTitle>
            <CardDescription>
              Anda juga dapat melihat seluruh siswa cabang di menu Siswa Cabang (Mode Backup).
            </CardDescription>
          </div>
          {myStudentsQuery.data && (
            <Badge variant="primary" className="tabular-nums">
              {myStudentsQuery.data.meta.total} Siswa
            </Badge>
          )}
        </CardHeader>
        <CardContent>
          {myStudentsQuery.isLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : myStudentsQuery.isError ? (
            <ErrorState
              message={extractErrorMessage(myStudentsQuery.error)}
              onRetry={() => void myStudentsQuery.refetch()}
            />
          ) : myStudentsQuery.data && myStudentsQuery.data.data.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {myStudentsQuery.data.data.map((student) => (
                <Link
                  key={student.id}
                  to={`/students/${student.id}`}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] p-3 transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-muted)]/40"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{student.fullName}</div>
                    <div className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                      Sekolah: {student.formalSchoolGrade} · {student.bookLanguage}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <SakamotoGradePill
                      name={student.activeSakamotoGradeName}
                      colorHex={student.activeSakamotoGradeColorHex}
                    />
                    <StudentStatusBadge status={student.status} />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--muted-foreground)]">
              Belum ada siswa yang ditetapkan kepada Anda sebagai Guru Pembimbing Utama.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4 text-[var(--primary)]" />
              Cabang Penugasan
            </CardTitle>
            <CardDescription>Data yang Anda lihat terkunci ke cabang ini.</CardDescription>
          </CardHeader>
          <CardContent>
            {branchQuery.isLoading ? (
              <Skeleton className="h-16 w-full" />
            ) : branchQuery.isError ? (
              <ErrorState
                message={extractErrorMessage(branchQuery.error)}
                onRetry={() => void branchQuery.refetch()}
              />
            ) : branchQuery.data ? (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{branchQuery.data.name}</span>
                  <Badge variant="outline">{branchQuery.data.code}</Badge>
                </div>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {branchQuery.data.address ?? 'Alamat belum diatur'}
                </p>
              </div>
            ) : (
              <p className="text-sm text-[var(--muted-foreground)]">Cabang belum ditetapkan.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <DoorOpen className="h-4 w-4 text-[var(--primary)]" />
              Ruangan Kelas Cabang
            </CardTitle>
            <CardDescription>Daftar ruangan aktif di cabang Anda.</CardDescription>
          </CardHeader>
          <CardContent>
            {roomsQuery.isLoading ? (
              <Skeleton className="h-16 w-full" />
            ) : roomsQuery.isError ? (
              <ErrorState
                message={extractErrorMessage(roomsQuery.error)}
                onRetry={() => void roomsQuery.refetch()}
              />
            ) : roomsQuery.data && roomsQuery.data.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {roomsQuery.data.map((room) => (
                  <Badge key={room.id} variant="neutral">
                    {room.name} · {getSchoolLevelLabel(room.dedicatedLevel)}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--muted-foreground)]">
                Cabang ini belum menggunakan pembagian ruangan fisik khusus.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="border-dashed">
          <CardContent className="flex items-start gap-3 p-5">
            <CalendarCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--muted-foreground)]" />
            <div>
              <div className="font-medium text-[var(--foreground)]">
                Log Sesi Harian (&lt; 1 Menit)
              </div>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Akan diaktifkan pada Fase Domain 4 (Penjadwalan &amp; Presensi) dan Domain 5
                (Progres Buku &amp; EHB).
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-dashed">
          <CardContent className="flex items-start gap-3 p-5">
            <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[var(--muted-foreground)]" />
            <div>
              <div className="font-medium text-[var(--foreground)]">
                Rapor Bulanan &amp; Mode Guru Pengganti
              </div>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Guru Utama menulis narasi &amp; menerbitkan rapor; Guru Pengganti dapat mengisi log
                sesi backup untuk siswa satu cabang.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
