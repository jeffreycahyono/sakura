import { useRef, useState, type DragEvent } from 'react';
import { FileText, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { cn } from '../lib/utils.js';
import { Button } from './button.js';
import { Label } from './label.js';

export interface FileUploadFieldProps {
  id: string;
  label: string;
  hint?: string;
  accept?: string;
  kind?: 'image' | 'document';
  value?: string | null;
  previewUrl?: string | null;
  disabled?: boolean;
  isUploading?: boolean;
  error?: string | null;
  onSelectFile: (file: File) => void | Promise<void>;
  onRemove?: () => void;
}

function getFileDisplayName(objectKey: string): string {
  const parts = objectKey.split('/');
  return parts[parts.length - 1] ?? objectKey;
}

export function FileUploadField({
  id,
  label,
  hint,
  accept = 'image/png,image/jpeg,image/webp',
  kind = 'image',
  value,
  previewUrl,
  disabled = false,
  isUploading = false,
  error,
  onSelectFile,
  onRemove,
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const hasValue = Boolean(value && value.trim().length > 0);
  const showImagePreview = kind === 'image' && Boolean(previewUrl);
  const isBusy = disabled || isUploading;

  const triggerPicker = () => {
    if (isBusy) return;
    inputRef.current?.click();
  };

  const handleFile = (file: File | undefined) => {
    if (!file || isBusy) return;
    void onSelectFile(file);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isBusy) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    handleFile(file);
  };

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        disabled={isBusy}
        className="sr-only"
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'rounded-[var(--radius-sm)] border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/35 p-3 transition-colors',
          isDragging && 'border-[var(--primary)] bg-[var(--primary)]/5',
          error && 'border-[var(--destructive)]',
          disabled && 'opacity-60',
        )}
      >
        {isUploading ? (
          <div className="flex min-h-[76px] items-center justify-center gap-2 text-xs text-[var(--muted-foreground)]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Mengunggah ke penyimpanan S3...</span>
          </div>
        ) : hasValue ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              {showImagePreview ? (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)]">
                  <img
                    src={previewUrl!}
                    alt={label}
                    className="h-full w-full object-contain p-1"
                  />
                </div>
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)]">
                  <FileText className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-[var(--foreground)]">
                  {getFileDisplayName(value!)}
                </p>
                <p className="truncate text-[11px] text-[var(--muted-foreground)]">
                  Tersimpan di S3 Object Storage
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="min-h-[36px]"
                disabled={isBusy}
                onClick={triggerPicker}
              >
                Ganti
              </Button>
              {onRemove && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-[36px] text-[var(--destructive)] hover:text-[var(--destructive)]"
                  disabled={isBusy}
                  onClick={onRemove}
                  aria-label={`Hapus ${label}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={isBusy}
            onClick={triggerPicker}
            className="flex min-h-[76px] w-full flex-col items-center justify-center gap-1 rounded-[var(--radius-sm)] px-3 py-2 text-center transition-colors hover:bg-[var(--surface-muted)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <UploadCloud className="h-5 w-5 text-[var(--muted-foreground)]" />
            <span className="text-xs font-medium text-[var(--foreground)]">
              Klik untuk memilih atau tarik berkas ke sini
            </span>
            {hint && (
              <span className="text-[11px] text-[var(--muted-foreground)]">{hint}</span>
            )}
          </button>
        )}
      </div>

      {hint && hasValue && (
        <p className="text-[11px] text-[var(--muted-foreground)]">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-[var(--destructive)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
