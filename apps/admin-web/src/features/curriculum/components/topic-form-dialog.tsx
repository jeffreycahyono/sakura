import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  BOOK_TOPIC_KINDS,
  createBookTopicSchema,
  detectEhbTopicHeading,
  type BookTopicDto,
  type CreateBookTopicFormInput,
  type CreateBookTopicInput,
  type UpdateBookTopicFormInput,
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
} from '@sakura/ui';
import { getBookTopicKindLabel } from '../view-models';

export interface TopicFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingTopic: BookTopicDto | null;
  nextTopicNumber: number;
  totalPages: number | null;
  isSubmitting: boolean;
  onCreate: (values: CreateBookTopicInput) => Promise<void>;
  onUpdate: (topicId: string, values: UpdateBookTopicFormInput) => Promise<void>;
}

export function TopicFormDialog({
  open,
  onOpenChange,
  editingTopic,
  nextTopicNumber,
  totalPages,
  isSubmitting,
  onCreate,
  onUpdate,
}: TopicFormDialogProps) {
  const isEditing = Boolean(editingTopic);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateBookTopicFormInput, unknown, CreateBookTopicInput>({
    resolver: zodResolver(createBookTopicSchema),
    defaultValues: {
      topicNumber: nextTopicNumber,
      title: '',
      startPage: 1,
      endPage: null,
      topicKind: 'MATERI',
      notes: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingTopic) {
      reset({
        topicNumber: editingTopic.topicNumber,
        title: editingTopic.title,
        startPage: editingTopic.startPage,
        endPage: editingTopic.endPage,
        topicKind: editingTopic.topicKind,
        notes: editingTopic.notes ?? '',
      });
    } else {
      reset({
        topicNumber: nextTopicNumber,
        title: '',
        startPage: 1,
        endPage: null,
        topicKind: 'MATERI',
        notes: '',
      });
    }
  }, [open, editingTopic, nextTopicNumber, reset]);

  const title = watch('title');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Submateri' : 'Tambah Submateri'}</DialogTitle>
          <DialogDescription>
            Rentang halaman dipakai untuk menarik judul submateri otomatis pada Log Sesi Harian
            Guru.{totalPages ? ` Total halaman buku: ${totalPages}.` : ''}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={handleSubmit(async (values) => {
            if (isEditing && editingTopic) {
              await onUpdate(editingTopic.id, {
                topicNumber: values.topicNumber,
                title: values.title,
                startPage: values.startPage,
                endPage: values.endPage,
                topicKind: values.topicKind,
                isEhbSection: values.topicKind === 'EHB' || values.topicKind === 'TES',
                notes: values.notes,
              });
            } else {
              await onCreate(values);
            }
          })}
        >
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="topic-num">No. Urut *</Label>
              <Input
                id="topic-num"
                type="number"
                min={1}
                className="tabular-nums"
                {...register('topicNumber')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="topic-start">Hal. Awal *</Label>
              <Input
                id="topic-start"
                type="number"
                min={1}
                className="tabular-nums"
                {...register('startPage')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="topic-end">Hal. Akhir</Label>
              <Input
                id="topic-end"
                type="number"
                min={1}
                placeholder="Opsional"
                className="tabular-nums"
                {...register('endPage')}
              />
              {errors.endPage && (
                <p className="text-xs text-[var(--destructive)]">{errors.endPage.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="topic-title">Judul Submateri *</Label>
            <Input
              id="topic-title"
              placeholder="Contoh: Penjumlahan Bersusun ke Bawah / Column Addition"
              {...register('title', {
                onBlur: () => {
                  if (!isEditing && typeof title === 'string' && detectEhbTopicHeading(title)) {
                    setValue('topicKind', 'EHB');
                  }
                },
              })}
            />
            {errors.title && (
              <p className="text-xs text-[var(--destructive)]">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="topic-kind">Jenis</Label>
              <Select id="topic-kind" {...register('topicKind')}>
                {BOOK_TOPIC_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {getBookTopicKindLabel(kind)}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="topic-notes">Catatan (Opsional)</Label>
              <Input id="topic-notes" placeholder="Catatan singkat..." {...register('notes')} />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Menyimpan...'
                : isEditing
                  ? 'Simpan Submateri'
                  : 'Tambah Submateri'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
