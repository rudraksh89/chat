import { Server } from 'socket.io';
import http from 'http';
import express from 'express';

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true
  }
});

const userSocketMap = {}; // { userId: socketId }

export const getReceiverSocketId = (receiverId) => {
  return userSocketMap[receiverId];
};

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  const userId = socket.handshake.query.userId;
  if (userId && userId !== "undefined") {
    userSocketMap[userId] = socket.id;
    console.log('User connected:', userId, 'Socket:', socket.id);
  }

  // Send online users to all connected clients
  io.emit('getOnlineUsers', Object.keys(userSocketMap));

  socket.on('sendMessage', (message) => {
    console.log('Send message event received:', message);
    const receiverSocketId = getReceiverSocketId(message.receiverId);
    
    if (receiverSocketId) {
      console.log('Sending message to receiver:', message.receiverId, 'Socket:', receiverSocketId);
      io.to(receiverSocketId).emit('newMessage', message);
      
      // Also send back to sender to confirm (optional)
      socket.emit('messageSent', message);
    } else {
      console.log('Receiver not online:', message.receiverId);
    }
  });

  socket.on('typing', ({ receiverId, isTyping }) => {
    console.log('Typing event:', receiverId, isTyping);
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('typing', { 
        userId: userId, 
        isTyping 
      });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    delete userSocketMap[userId];
    io.emit('getOnlineUsers', Object.keys(userSocketMap));
  });
});

export { app, io, server };