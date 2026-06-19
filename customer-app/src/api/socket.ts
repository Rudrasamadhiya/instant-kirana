import { io, Socket } from 'socket.io-client';
import { API_URL } from './config';

let socket: Socket | null = null;
export function getSocket(): Socket {
  if (!socket) {
    socket = io(API_URL, {
      transports: ['websocket'],
      // Resilient reconnection on flaky mobile networks. The push channel is
      // primary; screens (e.g. Tracking) poll over REST while `connected` is
      // false, so there is always a fallback while we retry here.
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,      // first retry after 1s
      reconnectionDelayMax: 8000,   // backoff capped at 8s
      randomizationFactor: 0.5,     // jitter to avoid thundering-herd reconnects
      timeout: 8000,
    });
  }
  return socket;
}

/**
 * Subscribe to this role/id's room. Re-emits on every (re)connect so the
 * subscription survives drops. Idempotent: the previous re-subscribe handler is
 * removed first, so calling subscribe() again never stacks duplicate listeners.
 */
let _resubscribe: (() => void) | null = null;
export function subscribe(role: string, id: string) {
  const s = getSocket();
  if (_resubscribe) s.off('connect', _resubscribe);
  _resubscribe = () => s.emit('subscribe', { role, id });
  if (s.connected) _resubscribe();
  s.on('connect', _resubscribe);
}
