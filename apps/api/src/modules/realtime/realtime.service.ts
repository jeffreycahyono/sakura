import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { createAdapter } from '@socket.io/redis-adapter';
import type {
  RealtimeClientToServerEvents,
  RealtimeServerToClientEvents,
  WaConversationViewer,
} from '@sakura/shared';
import Redis from 'ioredis';
import type { Server as HttpServer } from 'node:http';
import { Server, type Socket } from 'socket.io';
import type { ActorContext, RequestWithActor } from '../../common/auth/actor-context';
import { SESSION_RESOLVER, type SessionResolver } from '../../common/auth/session-resolver.token';
import { AUTH_REPOSITORY, type AuthRepository } from '../auth/domain/auth.repositories';

type TypedSocket = Socket<
  RealtimeClientToServerEvents,
  RealtimeServerToClientEvents,
  Record<string, never>,
  { actor: ActorContext; fullName: string }
>;

type TypedServer = Server<
  RealtimeClientToServerEvents,
  RealtimeServerToClientEvents,
  Record<string, never>,
  { actor: ActorContext; fullName: string }
>;

@Injectable()
export class RealtimeService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(RealtimeService.name);
  private io: TypedServer | null = null;
  private pubClient: Redis | null = null;
  private subClient: Redis | null = null;
  private readonly conversationViewers = new Map<string, Map<string, WaConversationViewer>>();

  constructor(
    @Inject(HttpAdapterHost) private readonly httpAdapterHost: HttpAdapterHost,
    @Inject(SESSION_RESOLVER) private readonly sessionResolver: SessionResolver,
    @Inject(AUTH_REPOSITORY) private readonly authRepo: AuthRepository,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (process.env.NODE_ENV === 'test') {
      return;
    }
    const adapter = this.httpAdapterHost?.httpAdapter;
    if (!adapter) {
      return;
    }
    const httpServer = adapter.getHttpServer?.() as HttpServer | undefined;
    if (!httpServer) {
      return;
    }

    const allowedOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const io: TypedServer = new Server(httpServer, {
      path: '/socket.io',
      cors: {
        origin: allowedOrigins,
        credentials: true,
      },
      connectionStateRecovery: {
        maxDisconnectionDuration: 2 * 60 * 1000,
      },
    });

    await this.attachRedisAdapterIfAvailable(io);

    io.use(async (socket, next) => {
      try {
        const fakeReq: RequestWithActor = {
          headers: socket.handshake.headers as Record<string, string | string[] | undefined>,
          method: 'GET',
          url: '/socket.io',
          ip: socket.handshake.address,
        };
        const actor = await this.sessionResolver.resolveFromRequest(fakeReq);
        if (!actor || !actor.userId) {
          next(new Error('UNAUTHORIZED'));
          return;
        }
        const summary = await this.authRepo.findUserSummaryById(actor.userId);
        if (!summary || !summary.isActive) {
          next(new Error('UNAUTHORIZED'));
          return;
        }
        socket.data.actor = actor;
        socket.data.fullName = summary.fullName;
        next();
      } catch (err) {
        this.logger.warn(`Socket.IO auth rejected: ${err instanceof Error ? err.message : 'unknown'}`);
        next(new Error('UNAUTHORIZED'));
      }
    });

    io.on('connection', (socket: TypedSocket) => {
      this.handleConnection(socket);
    });

    this.io = io;
    this.logger.log('Socket.IO server attached at /socket.io');
  }

  private async attachRedisAdapterIfAvailable(io: TypedServer): Promise<void> {
    const valkeyUrl = process.env.VALKEY_URL?.trim();
    if (!valkeyUrl) {
      return;
    }
    const pub = new Redis(valkeyUrl, { lazyConnect: true, maxRetriesPerRequest: 1 });
    const sub = pub.duplicate();
    const swallowError = (label: string) => (err: Error) => {
      this.logger.warn(`Socket.IO Valkey ${label} error: ${err.message}`);
    };
    pub.on('error', swallowError('pub'));
    sub.on('error', swallowError('sub'));

    try {
      await Promise.all([pub.connect(), sub.connect()]);
      io.adapter(createAdapter(pub, sub));
      this.pubClient = pub;
      this.subClient = sub;
      this.logger.log('Socket.IO Redis/Valkey adapter enabled');
    } catch (err) {
      this.logger.warn(
        `Valkey adapter unavailable, falling back to in-memory Socket.IO adapter: ${err instanceof Error ? err.message : 'unknown'}`,
      );
      pub.disconnect();
      sub.disconnect();
    }
  }

  private handleConnection(socket: TypedSocket): void {
    const { actor, fullName } = socket.data;
    if (!actor.userId) {
      socket.disconnect(true);
      return;
    }

    void socket.join(`user:${actor.userId}`);

    if (actor.role === 'SUPER_ADMIN' || actor.role === 'OWNER') {
      void socket.join('role:GLOBAL');
      void socket.join('whatsapp:staff');
    } else if (actor.role === 'BRANCH_ADMIN' && actor.branchId) {
      void socket.join(`branch:${actor.branchId}`);
      void socket.join(`whatsapp:staff:${actor.branchId}`);
    } else if (actor.role === 'TEACHER' && actor.branchId) {
      void socket.join(`branch:${actor.branchId}`);
    }

    socket.on('wa:conversation:join', ({ conversationId, branchId }) => {
      if (!conversationId || !branchId) return;
      const isGlobal = actor.role === 'SUPER_ADMIN' || actor.role === 'OWNER';
      const isBranchAdmin = actor.role === 'BRANCH_ADMIN' && actor.branchId === branchId;
      if (!isGlobal && !isBranchAdmin) {
        return;
      }

      const room = `wa:conv:${conversationId}`;
      void socket.join(room);

      let viewers = this.conversationViewers.get(conversationId);
      if (!viewers) {
        viewers = new Map();
        this.conversationViewers.set(conversationId, viewers);
      }
      viewers.set(socket.id, {
        userId: actor.userId!,
        fullName,
        role: actor.role,
        branchId: actor.branchId,
      });

      this.broadcastPresence(conversationId);
    });

    socket.on('wa:conversation:leave', ({ conversationId }) => {
      if (!conversationId) return;
      void socket.leave(`wa:conv:${conversationId}`);
      const viewers = this.conversationViewers.get(conversationId);
      if (viewers && viewers.delete(socket.id)) {
        if (viewers.size === 0) {
          this.conversationViewers.delete(conversationId);
        }
        this.broadcastPresence(conversationId);
      }
    });

    socket.on('disconnect', () => {
      for (const [conversationId, viewers] of this.conversationViewers.entries()) {
        if (viewers.delete(socket.id)) {
          if (viewers.size === 0) {
            this.conversationViewers.delete(conversationId);
          }
          this.broadcastPresence(conversationId);
        }
      }
    });
  }

  private broadcastPresence(conversationId: string): void {
    if (!this.io) return;
    const viewersMap = this.conversationViewers.get(conversationId);
    const uniqueByUser = new Map<string, WaConversationViewer>();
    if (viewersMap) {
      for (const viewer of viewersMap.values()) {
        uniqueByUser.set(viewer.userId, viewer);
      }
    }
    this.io.to(`wa:conv:${conversationId}`).emit('wa:conversation.presence', {
      conversationId,
      viewers: Array.from(uniqueByUser.values()),
    });
  }

  emitToUser<K extends keyof RealtimeServerToClientEvents>(
    userId: string,
    event: K,
    payload: Parameters<RealtimeServerToClientEvents[K]>[0],
  ): void {
    if (!this.io) return;
    (this.io.to(`user:${userId}`) as unknown as { emit: (ev: string, data: unknown) => void }).emit(
      event,
      payload,
    );
  }

  emitToBranchStaff<K extends keyof RealtimeServerToClientEvents>(
    branchId: string,
    event: K,
    payload: Parameters<RealtimeServerToClientEvents[K]>[0],
  ): void {
    if (!this.io) return;
    (
      this.io.to(['role:GLOBAL', `whatsapp:staff:${branchId}`]) as unknown as {
        emit: (ev: string, data: unknown) => void;
      }
    ).emit(event, payload);
  }

  async onModuleDestroy(): Promise<void> {
    if (this.io) {
      await new Promise<void>((resolve) => {
        this.io!.close(() => resolve());
      });
      this.io = null;
    }
    if (this.pubClient) {
      this.pubClient.disconnect();
      this.pubClient = null;
    }
    if (this.subClient) {
      this.subClient.disconnect();
      this.subClient = null;
    }
  }
}
