import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DoorOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { CreateRoomFormInput, RoomDto } from '@sakura/shared';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  ErrorState,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { extractErrorMessage, getSchoolLevelLabel } from '../view-models';
import { RoomFormDialog } from './room-form-dialog';

export interface BranchRoomsTabProps {
  branchId: string;
  branchCode: string;
}

export function BranchRoomsTab({ branchId, branchCode }: BranchRoomsTabProps) {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomDto | null>(null);
  const [deletingRoom, setDeletingRoom] = useState<RoomDto | null>(null);

  const roomsQuery = useQuery({
    queryKey: queryKeys.rooms.byBranch(branchId),
    queryFn: () => sakuraApi.rooms.listByBranch(branchId),
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.rooms.byBranch(branchId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.branches.detail(branchId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.branches.all });
  };

  const createMutation = useMutation({
    mutationFn: (values: CreateRoomFormInput) => sakuraApi.rooms.create(branchId, values),
    onSuccess: () => {
      toast.success('Ruangan berhasil ditambahkan.');
      invalidate();
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: CreateRoomFormInput }) =>
      sakuraApi.rooms.update(id, {
        name: values.name,
        dedicatedLevel: values.dedicatedLevel ?? null,
        capacity: Number(values.capacity ?? 5),
        isActive: values.isActive ?? true,
      }),
    onSuccess: () => {
      toast.success('Data ruangan berhasil diperbarui.');
      invalidate();
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => sakuraApi.rooms.delete(id),
    onSuccess: () => {
      toast.success('Ruangan berhasil dihapus.');
      setDeletingRoom(null);
      invalidate();
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const handleOpenCreate = () => {
    setEditingRoom(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (room: RoomDto) => {
    setEditingRoom(room);
    setFormOpen(true);
  };

  const handleSubmit = async (values: CreateRoomFormInput) => {
    if (editingRoom) {
      await updateMutation.mutateAsync({ id: editingRoom.id, values });
    } else {
      await createMutation.mutateAsync(values);
    }
  };

  if (roomsQuery.isLoading) {
    return (
      <div className="space-y-3" aria-label="Memuat ruangan">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (roomsQuery.isError) {
    return (
      <ErrorState
        message={extractErrorMessage(roomsQuery.error, 'Tidak dapat memuat daftar ruangan.')}
        onRetry={() => void roomsQuery.refetch()}
      />
    );
  }

  const rooms = roomsQuery.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Ruangan Kelas ({branchCode})
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            Opsional — cabang tetap dapat menyusun jadwal murni per Guru × Hari × Jam.
          </p>
        </div>
        {rooms.length > 0 && (
          <Button onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" />
            Tambah Ruangan
          </Button>
        )}
      </div>

      {rooms.length === 0 ? (
        <EmptyState
          icon={<DoorOpen className="h-6 w-6" />}
          title="Belum ada ruangan terdaftar"
          description="Pengisian ruangan bersifat opsional. Cabang tetap dapat menyusun jadwal langsung per Guru × Hari × Jam tanpa membuat ruangan."
          action={
            <Button onClick={handleOpenCreate}>
              <Plus className="h-4 w-4" />
              Tambah Ruangan (Opsional)
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden overflow-hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Ruangan</TableHead>
                  <TableHead>Peruntukan Jenjang</TableHead>
                  <TableHead>Kapasitas</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rooms.map((room) => (
                  <TableRow key={room.id}>
                    <TableCell className="font-medium">{room.name}</TableCell>
                    <TableCell>
                      <Badge variant={room.dedicatedLevel === 'TK' ? 'primary' : 'neutral'}>
                        {getSchoolLevelLabel(room.dedicatedLevel)}
                      </Badge>
                    </TableCell>
                    <TableCell className="tabular-nums">{room.capacity} kursi</TableCell>
                    <TableCell>
                      <Badge variant={room.isActive ? 'success' : 'neutral'}>
                        {room.isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Ubah ${room.name}`}
                          onClick={() => handleOpenEdit(room)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Ubah
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[var(--destructive)] hover:bg-[var(--destructive-soft)]/60"
                          aria-label={`Hapus ${room.name}`}
                          onClick={() => setDeletingRoom(room)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Hapus
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {rooms.map((room) => (
              <Card key={room.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-[var(--foreground)]">{room.name}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge variant={room.dedicatedLevel === 'TK' ? 'primary' : 'neutral'}>
                          {getSchoolLevelLabel(room.dedicatedLevel)}
                        </Badge>
                        <Badge variant="outline" className="tabular-nums">
                          {room.capacity} kursi
                        </Badge>
                      </div>
                    </div>
                    <Badge variant={room.isActive ? 'success' : 'neutral'}>
                      {room.isActive ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </div>
                  <div className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-3">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="min-h-[44px] flex-1"
                      onClick={() => handleOpenEdit(room)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Ubah
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="min-h-[44px] flex-1 text-[var(--destructive)] hover:bg-[var(--destructive-soft)]/60"
                      onClick={() => setDeletingRoom(room)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      <RoomFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editingRoom={editingRoom}
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      <Dialog open={deletingRoom !== null} onOpenChange={(o) => !o && setDeletingRoom(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Hapus Ruangan?</DialogTitle>
            <DialogDescription>
              Ruangan <strong>{deletingRoom?.name}</strong> akan dihapus permanen dari cabang{' '}
              <strong>{branchCode}</strong>.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDeletingRoom(null)}>
              Batal
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => deletingRoom && deleteMutation.mutate(deletingRoom.id)}
            >
              {deleteMutation.isPending ? 'Menghapus...' : 'Ya, Hapus'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
