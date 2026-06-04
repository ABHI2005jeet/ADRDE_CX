import { io } from 'socket.io-client';

let socket;

export function getSocket(userId) {
  if (!socket) {
    socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      transports: ['websocket'],
      autoConnect: true,
    });
  }

  if (userId) {
    socket.emit('join-user-room', userId);
  }

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = undefined;
  }
}
