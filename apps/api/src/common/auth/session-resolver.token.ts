import type { RequestWithActor, ActorContext } from './actor-context';

export const SESSION_RESOLVER = Symbol('SESSION_RESOLVER');

export interface SessionResolver {
  resolveFromRequest(request: RequestWithActor): Promise<ActorContext | null>;
}
