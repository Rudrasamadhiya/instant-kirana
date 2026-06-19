import { io, Socket } from 'socket.io-client';
import { API_URL } from './config';
let socket: Socket | null = null;
export function getSocket(): Socket {
  if (!socket) socket = io(API_URL, { transports: ['websocket'] });
  return socket;
}
export function subscribe(role: string, id: string) {
  const s = getSocket();
  const send = () => s.emit('subscribe', { role, id });
  if (s.connected) send();
  s.on('connect', send);
}
