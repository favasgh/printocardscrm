import { Server } from 'socket.io';
import { getAllowedOrigins } from '../config/cors.js';

let ioInstance = null;

export const initSocket = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: getAllowedOrigins(),
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  ioInstance.on('connection', (socket) => {
    console.log(`[Socket Connected]: ${socket.id}`);

    socket.on('join_user', (userId) => {
      if (userId) {
        socket.join(`user_${userId}`);
        console.log(`User ${userId} joined room user_${userId}`);
      }
    });

    socket.on('join_department', (deptCode) => {
      if (deptCode) {
        socket.join(`dept_${deptCode}`);
        console.log(`Socket joined dept_${deptCode}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket Disconnected]: ${socket.id}`);
    });
  });

  return ioInstance;
};

export const getIO = () => {
  return ioInstance;
};

export const emitToUser = (userId, event, payload) => {
  if (ioInstance) {
    ioInstance.to(`user_${userId}`).emit(event, payload);
  }
};

export const emitToDepartment = (deptCode, event, payload) => {
  if (ioInstance) {
    ioInstance.to(`dept_${deptCode}`).emit(event, payload);
  }
};

export const emitBroadcast = (event, payload) => {
  if (ioInstance) {
    ioInstance.emit(event, payload);
  }
};
