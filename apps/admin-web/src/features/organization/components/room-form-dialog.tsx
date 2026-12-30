import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  createRoomSchema,
  SCHOOL_LEVELS,
  type CreateRoomFormInput,
  type CreateRoomInput,
  type RoomDto,
} from '@sakura/shared';
import {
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

export interface RoomFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingRoom: RoomDto | null;
  onSubmit: (values: CreateRoomFormInput) => Promise<void>;
  isSubmitting: boolean;
}

export function RoomFormDialog({
  open,
  onOpenChange,
  editingRoom,
  onSubmit,
  isSubmitting,
}: RoomFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateRoomFormInput, unknown, CreateRoomInput>({
    resolver: zodResolver(createRoomSchema),
    defaultValues: {
      name: '',
      dedicatedLevel: null,
      capacity: 5,
      isActive: true,
    },
  });

  useEffect(() => {
    if (open) {
      if (editingRoom) {
        reset({
          name: editingRoom.name,
          dedicatedLevel: editingRoom.dedicatedLevel,
          capacity: editingRoom.capacity,
          isActive: editingRoom.isActive,
        });
      } else {
        reset({
          name: '',
          dedicatedLevel: null,
          capacity: 5,
          isActive: true,
        });
      }
    }
  }, [open, editingRoom, reset]);

  const isActive = watch('isActive') ?? true;
  const dedicatedLevel = watch('dedicatedLevel') ?? '';

  const submitHandler = handleSubmit(async (data) => {
    await onSubmit({
      name: data.name,
      dedicatedLevel: data.dedicatedLevel ?? null,
      capacity: data.capacity,
      isActive: data.isActive,
    });
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editingRoom ? 'Ubah Ruangan Kelas' : 'Tambah Ruangan (Opsional)'}
          </DialogTitle>
          <DialogDescription>
            Ruangan bersifat opsional untuk cabang yang menggunakan jadwal Guru × Hari × Jam.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submitHandler} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="room-name">Nama Ruangan *</Label>
            <Input id="room-name" placeholder="Contoh: Ruang TK" {...register('name')} />
            {errors.name && (
              <p className="text-xs text-[var(--destructive)]">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="room-level">Khusus Jenjang</Label>
              <Select
                id="room-level"
                value={dedicatedLevel}
                onChange={(e) => {
                  const val = e.target.value;
                  setValue(
                    'dedicatedLevel',
                    val === '' ? null : (val as (typeof SCHOOL_LEVELS)[number]),
                  );
                }}
              >
                <option value="">Umum (Semua Jenjang)</option>
                <option value="TK">Khusus TK</option>
                <option value="SD">SD</option>
                <option value="SMP">SMP</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="room-capacity">Kapasitas Kursi</Label>
              <Input
                id="room-capacity"
                type="number"
                min={1}
                max={50}
                className="tabular-nums"
                {...register('capacity', { valueAsNumber: true })}
              />
              {errors.capacity && (
                <p className="text-xs text-[var(--destructive)]">{errors.capacity.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/50 px-3.5 py-2.5">
            <div>
              <Label htmlFor="room-active">Ruangan Aktif</Label>
              <p className="text-xs text-[var(--muted-foreground)]">
                Tersedia untuk dipilih saat penjadwalan.
              </p>
            </div>
            <Switch
              id="room-active"
              checked={isActive}
              onCheckedChange={(checked) => setValue('isActive', checked)}
            />
          </div>

          <DialogFooter>
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Menyimpan...' : editingRoom ? 'Simpan Perubahan' : 'Tambah Ruangan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
