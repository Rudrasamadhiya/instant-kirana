/**
 * Socket.io connection to the Order Service.
 *
 * The gateway joins the client to room `store:<storeId>`.
 * We pass storeId as a handshake query param because the auth JWT
 * does not currently embed storeId (the gateway falls back to query.storeId).
 *
 * Events emitted by the server:
 *   order:new     → { id, storeId, totalAmount, items, ... }
 *   order:updated → { orderId, status }
 */
import { io, Socket } from 'socket.io-client';
import { ORDER_URL } from './config';

let socket: Socket | null = null;

export function connectSocket(accessToken: string, storeId: string): Socket {
  if (socket?.connected) return socket;
  socket?.disconnect();

  socket = io(ORDER_URL, {
    auth:      { token: accessToken },
    query:     { storeId },          // fallback so gateway can join the right room
    transports: ['websocket'],
    // Never permanently give up — a shop tab may sit open all day on flaky wifi.
    // Push is the primary channel; screens still read fresh state on focus/refresh.
    reconnection: true,
    reconnectionAttempts: Infinity,  // was 8 → stopped reconnecting after ~30s offline
    reconnectionDelay:    2000,      // first retry after 2s
    reconnectionDelayMax: 10000,     // backoff capped at 10s
    randomizationFactor:  0.5,       // jitter to avoid synchronized reconnect storms
    timeout:              10000,
  });

  socket.on('connect',       () => console.log('[socket] connected'));
  socket.on('disconnect',    () => console.log('[socket] disconnected'));
  socket.on('connect_error', (e) => console.warn('[socket] error:', e.message));

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}
