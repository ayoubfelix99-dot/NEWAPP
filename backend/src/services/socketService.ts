import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';

interface AuthenticatedSocket extends Socket {
  user?: {
    id: string;
    role: string;
  };
}

export const setupSocketHandlers = (io: Server) => {
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role: string };
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket: AuthenticatedSocket) => {
    const userId = socket.user!.id;
    const userRole = socket.user!.role;

    if (userRole === 'CLIENT') {
      const hasOrder = await prisma.order.findFirst({ where: { userId } });
      if (!hasOrder) {
        socket.emit('error', 'You must place an order before using the chat.');
        socket.disconnect();
        return;
      }
      socket.join(`chat_${userId}`);
    } else if (userRole === 'ADMIN') {
      socket.join('admins');
    }

    socket.on('sendMessage', async (data) => {
      try {
        const message = await prisma.chatMessage.create({
          data: {
            senderId: userId,
            receiverId: data.receiverId || null,
            content: data.content,
          },
        });

        if (userRole === 'CLIENT') {
          io.to('admins').emit('newMessage', message);
          io.to(`chat_${userId}`).emit('newMessage', message);
        } else if (userRole === 'ADMIN') {
          if (data.receiverId) {
            io.to(`chat_${data.receiverId}`).emit('newMessage', message);
            io.to('admins').emit('newMessage', message);
          }
        }
      } catch (error) {
        console.error('Error saving message:', error);
      }
    });
  });
};
