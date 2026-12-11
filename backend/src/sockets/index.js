import { Server } from 'socket.io';
import { prisma } from '../config/db.js';
import { verifyToken } from '../utils/token.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let io = null;

export function initSocket(httpServer, prismaInstance) {
  io = new Server(httpServer, {
    cors: { origin: env.clientOrigins, credentials: true },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization;
      if (!token) return next(new Error('Authentication error: no token'));

      let payload;
      if (token.startsWith('Bearer ')) {
        payload = verifyToken(token.substring(7));
      } else {
        payload = verifyToken(token);
      }
      socket.user = await prisma.user.findUnique({
        where: { id: payload.sub },
        omit: { password: true, refreshTokens: true },
      });
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.user;
    if (user) {
      logger.info(`Socket ulandi: ${socket.id}, foydalanuvchi: ${user.username}`);
      socket.join(`user_${user.id}`);

      // Notify others that user is online
      socket.broadcast.emit(`user_online_${user.id}`, { status: 'online', userId: user.id });
    }

    socket.on('disconnect', () => {
      const user = socket.user;
      if (user) {
        logger.info(`Socket uzildi: ${socket.id}, foydalanuvchi: ${user.username}`);
        socket.broadcast.emit(`user_offline_${user.id}`, { status: 'offline', userId: user.id });
      }
    });

    // Send notification to specific user
    socket.on('notify', (data) => {
      const { userId, title, message } = data;
      io.to(`user_${userId}`).emit('notification', { title, message });
    });

    // Typing indicator
    socket.on('typing', (data) => {
      const { targetUserId, conversationId } = data;
      socket.to(`conversation_${conversationId}`).emit('typing', {
        userId: user?.id,
        targetUserId,
      });
    });

    // Read message
    socket.on('message:read', (data) => {
      const { messageId, conversationId } = data;
      // Update message as read in DB
      // io.to(`conversation_${conversationId}`).emit('message_read', { messageId });
    });
  });

  return io;
}

export const getIO = () => {
  if (!io) throw new Error('Socket.IO hali ishga tushirilmagan');
  return io;
};