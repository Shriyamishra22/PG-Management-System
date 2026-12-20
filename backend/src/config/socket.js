import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from './env.js';

let ioInstance = null;

export function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.clientUrls,
      credentials: true
    }
  });

  ioInstance.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Authentication token required'));
      }
      const decoded = jwt.verify(token, env.jwtSecret);
      if (decoded.role !== 'ADMIN') {
        return next(new Error('Admin socket role required'));
      }
      socket.adminId = String(decoded.id);
      return next();
    } catch {
      return next(new Error('Invalid token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    socket.join(`admin:${socket.adminId}`);
  });

  return ioInstance;
}

export function emitAdminNotification(adminId, notification) {
  if (!ioInstance) return;
  ioInstance.to(`admin:${String(adminId)}`).emit('notification:new', notification);
}
