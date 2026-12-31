import type {
  RealtimeClientToServerEvents,
  RealtimeServerToClientEvents,
} from '@sakura/shared';
import { io, type Socket } from 'socket.io-client';

export type SakuraRealtimeSocket = Socket<
  RealtimeServerToClientEvents,
  RealtimeClientToServerEvents
>;

export interface RealtimeClientConfig {
  baseUrl: string;
}

export function createSakuraRealtimeClient(config: RealtimeClientConfig): SakuraRealtimeSocket {
  const normalizedBase = config.baseUrl.replace(/\/+$/, '');
  return io(normalizedBase, {
    path: '/socket.io',
    withCredentials: true,
    autoConnect: false,
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10_000,
  });
}
