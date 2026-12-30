import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RoomDto } from '@sakura/shared';
import { BranchRoomsTab } from './branch-rooms-tab';

const mockListRooms = vi.fn();
const mockCreateRoom = vi.fn();
const mockUpdateRoom = vi.fn();
const mockDeleteRoom = vi.fn();

vi.mock('../../../lib/api', () => ({
  sakuraApi: {
    rooms: {
      listByBranch: (...args: unknown[]) => mockListRooms(...args),
      create: (...args: unknown[]) => mockCreateRoom(...args),
      update: (...args: unknown[]) => mockUpdateRoom(...args),
      delete: (...args: unknown[]) => mockDeleteRoom(...args),
    },
  },
}));

const sampleRoom: RoomDto = {
  id: '44444444-4444-4444-8444-444444444444',
  branchId: '11111111-1111-4111-8111-111111111111',
  name: 'Ruang TK',
  dedicatedLevel: 'TK',
  capacity: 5,
  isActive: true,
  createdAt: '2026-12-19T00:00:00.000Z',
};

function renderTab(branchCode = 'KBP') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <BranchRoomsTab branchId={sampleRoom.branchId} branchCode={branchCode} />
    </QueryClientProvider>,
  );
}

describe('BranchRoomsTab', () => {
  beforeEach(() => {
    mockListRooms.mockReset();
    mockCreateRoom.mockReset();
    mockUpdateRoom.mockReset();
    mockDeleteRoom.mockReset();
  });

  it('shows informative optional-rooms empty state for KBP with zero rooms', async () => {
    mockListRooms.mockResolvedValue([]);
    renderTab('KBP');
    expect(await screen.findByText('Belum ada ruangan terdaftar')).toBeInTheDocument();
    expect(screen.getAllByText(/Guru × Hari × Jam/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /tambah ruangan \(opsional\)/i })).toBeInTheDocument();
  });

  it('creates a new room from the optional empty state', async () => {
    const user = userEvent.setup();
    mockListRooms.mockResolvedValue([]);
    mockCreateRoom.mockResolvedValue(sampleRoom);

    renderTab('KBP');
    await user.click(await screen.findByRole('button', { name: /tambah ruangan \(opsional\)/i }));
    await user.type(screen.getByLabelText(/nama ruangan/i), 'Ruang TK');
    await user.selectOptions(screen.getByLabelText(/khusus jenjang/i), 'TK');
    await user.click(screen.getByRole('button', { name: /tambah ruangan/i }));

    await waitFor(() => {
      expect(mockCreateRoom).toHaveBeenCalledWith(sampleRoom.branchId, {
        name: 'Ruang TK',
        dedicatedLevel: 'TK',
        capacity: 5,
        isActive: true,
      });
    });
  });

  it('edits and deletes an existing room', async () => {
    const user = userEvent.setup();
    mockListRooms.mockResolvedValue([sampleRoom]);
    mockUpdateRoom.mockResolvedValue({ ...sampleRoom, name: 'Ruang TK Baru' });
    mockDeleteRoom.mockResolvedValue(undefined);

    renderTab('TKI');
    expect((await screen.findAllByText('Ruang TK')).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Ubah Ruang TK' }));
    const nameInput = screen.getByLabelText(/nama ruangan/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Ruang TK Baru');
    await user.click(screen.getByRole('button', { name: /simpan perubahan/i }));

    await waitFor(() => {
      expect(mockUpdateRoom).toHaveBeenCalledWith(sampleRoom.id, {
        name: 'Ruang TK Baru',
        dedicatedLevel: 'TK',
        capacity: 5,
        isActive: true,
      });
    });

    await user.click(screen.getByRole('button', { name: 'Hapus Ruang TK' }));
    await user.click(screen.getByRole('button', { name: /ya, hapus/i }));

    await waitFor(() => {
      expect(mockDeleteRoom).toHaveBeenCalledWith(sampleRoom.id);
    });
  });
});
