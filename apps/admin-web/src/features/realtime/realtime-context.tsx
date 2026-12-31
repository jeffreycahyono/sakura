import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { createSakuraRealtimeClient, type SakuraRealtimeSocket } from '@sakura/api-client';
import type { WaConversationViewer, WhatsappSessionDto } from '@sakura/shared';
import { API_BASE_URL } from '../../lib/api';
import { queryKeys } from '../../lib/query-keys';
import { useAuth } from '../auth/auth-context';

export interface RealtimeContextValue {
  isConnected: boolean;
  lastSessionEvent: WhatsappSessionDto | null;
  presenceByConversation: Record<string, WaConversationViewer[]>;
  joinConversation: (conversationId: string, branchId: string) => void;
  leaveConversation: (conversationId: string) => void;
}

const DEFAULT_VALUE: RealtimeContextValue = {
  isConnected: false,
  lastSessionEvent: null,
  presenceByConversation: {},
  joinConversation: () => undefined,
  leaveConversation: () => undefined,
};

const RealtimeContext = createContext<RealtimeContextValue>(DEFAULT_VALUE);

function isTestEnvironment(): boolean {
  if (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test') {
    return true;
  }
  const maybeProcess = (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process;
  return maybeProcess?.env?.NODE_ENV === 'test';
}

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, effectiveUser } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const socketRef = useRef<SakuraRealtimeSocket | null>(null);

  const [isConnected, setIsConnected] = useState(false);
  const [lastSessionEvent, setLastSessionEvent] = useState<WhatsappSessionDto | null>(null);
  const [presenceByConversation, setPresenceByConversation] = useState<
    Record<string, WaConversationViewer[]>
  >({});

  const shouldConnect =
    !isTestEnvironment() &&
    isAuthenticated &&
    Boolean(effectiveUser) &&
    effectiveUser?.role !== 'PARENT';

  useEffect(() => {
    if (!shouldConnect) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setIsConnected(false);
      setPresenceByConversation({});
      return;
    }

    const socket = createSakuraRealtimeClient({ baseUrl: API_BASE_URL });
    socketRef.current = socket;

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    socket.on('notification:new', (notif) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
      const action = notif.linkUrl
        ? {
            label: 'Buka',
            onClick: () => navigate(notif.linkUrl!),
          }
        : undefined;

      if (notif.type === 'WA_INBOUND_PARENT') {
        toast.info(notif.title, {
          description: notif.body,
          action,
          duration: 7000,
        });
      } else if (notif.type === 'WA_INBOUND_UNKNOWN') {
        toast.warning(notif.title, {
          description: notif.body,
          action,
          duration: 7000,
        });
      } else if (notif.type === 'WA_SESSION_DISCONNECTED') {
        toast.error(notif.title, {
          description: notif.body,
          action,
          duration: 10000,
        });
      } else {
        toast(notif.title, { description: notif.body, action });
      }
    });

    socket.on('wa:message.inbound', ({ conversation }) => {
      void queryClient.invalidateQueries({ queryKey: ['whatsapp', 'conversations'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.whatsapp.messages(conversation.id) });
    });

    socket.on('wa:message.outbound', ({ conversation }) => {
      void queryClient.invalidateQueries({ queryKey: ['whatsapp', 'conversations'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.whatsapp.messages(conversation.id) });
    });

    socket.on('wa:message.ack', ({ conversationId }) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.whatsapp.messages(conversationId) });
    });

    socket.on('wa:session.status', (session) => {
      setLastSessionEvent(session);
      void queryClient.invalidateQueries({ queryKey: queryKeys.whatsapp.sessions });
      void queryClient.invalidateQueries({ queryKey: queryKeys.whatsapp.readiness });
    });

    socket.on('wa:conversation.presence', ({ conversationId, viewers }) => {
      setPresenceByConversation((prev) => ({
        ...prev,
        [conversationId]: viewers,
      }));
    });

    socket.connect();

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [shouldConnect, queryClient, navigate]);

  const joinConversation = useCallback((conversationId: string, branchId: string) => {
    socketRef.current?.emit('wa:conversation:join', { conversationId, branchId });
  }, []);

  const leaveConversation = useCallback((conversationId: string) => {
    socketRef.current?.emit('wa:conversation:leave', { conversationId });
  }, []);

  const value = useMemo<RealtimeContextValue>(
    () => ({
      isConnected,
      lastSessionEvent,
      presenceByConversation,
      joinConversation,
      leaveConversation,
    }),
    [isConnected, lastSessionEvent, presenceByConversation, joinConversation, leaveConversation],
  );

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}

export function useRealtime(): RealtimeContextValue {
  return useContext(RealtimeContext);
}
