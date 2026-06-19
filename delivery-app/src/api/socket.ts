import { io, Socket } from 'socket.io-client';
import { API_URL } from './config';
import { getAuthToken } from './client';

let socket: Socket | null = null;

/** Socket authenticated with the delivery-boy JWT — server puts us in our own room. */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(API_URL, {
      transports: ['websocket'],
      auth: { token: getAuthToken() },
    });
  }
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}

export function subscribe(role: string, id: string) {
  const s = getSocket();
  const send = () => s.emit('subscribe', { role, id });
  if (s.connected) send();
  s.on('connect', send);
}
