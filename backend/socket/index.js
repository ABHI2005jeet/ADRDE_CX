export function registerSocketHandlers(io) {
  io.on('connection', (socket) => {
    socket.on('join-user-room', (userId) => {
      if (userId) socket.join(`user:${userId}`);
    });
  });
}

export function emitPortalNotification(io, notification) {
  io.emit('notification', notification);
}
