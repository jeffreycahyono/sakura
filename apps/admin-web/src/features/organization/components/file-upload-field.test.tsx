import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FileUploadField } from '@sakura/ui';

describe('FileUploadField', () => {
  it('renders empty dropzone prompt and triggers onSelectFile on file selection', async () => {
    const onSelectFile = vi.fn();
    render(
      <FileUploadField
        id="logo-upload"
        label="Logo Cabang"
        hint="PNG, JPEG, atau WebP · Maks. 2 MB"
        onSelectFile={onSelectFile}
      />,
    );

    expect(screen.getByText('Logo Cabang')).toBeInTheDocument();
    expect(screen.getByText('Klik untuk memilih atau tarik berkas ke sini')).toBeInTheDocument();

    const input = screen.getByLabelText('Logo Cabang') as HTMLInputElement;
    const file = new File([new Uint8Array([1, 2, 3])], 'logo.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(onSelectFile).toHaveBeenCalledWith(file);
    });
  });

  it('shows image preview and calls onRemove when value and previewUrl are provided', () => {
    const onRemove = vi.fn();
    render(
      <FileUploadField
        id="sig-upload"
        label="Tanda Tangan Director"
        value="dev/branches/1/director-signature/abc.png"
        previewUrl="https://s3.ap-southeast-1.idrivee2.com/sakura/dev/abc.png?sig=1"
        onSelectFile={vi.fn()}
        onRemove={onRemove}
      />,
    );

    const img = screen.getByRole('img', { name: 'Tanda Tangan Director' });
    expect(img).toHaveAttribute(
      'src',
      'https://s3.ap-southeast-1.idrivee2.com/sakura/dev/abc.png?sig=1',
    );
    expect(screen.getByText('abc.png')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Hapus Tanda Tangan Director' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('renders loading and error states', () => {
    const { rerender } = render(
      <FileUploadField
        id="up"
        label="Logo"
        isUploading
        onSelectFile={vi.fn()}
      />,
    );
    expect(screen.getByText('Mengunggah ke penyimpanan S3...')).toBeInTheDocument();

    rerender(
      <FileUploadField
        id="up"
        label="Logo"
        error="Ukuran berkas melebihi batas maksimal 2 MB."
        onSelectFile={vi.fn()}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Ukuran berkas melebihi batas maksimal 2 MB.',
    );
  });
});
