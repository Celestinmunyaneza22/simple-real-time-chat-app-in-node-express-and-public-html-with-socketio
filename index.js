const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = 3000;

app.use(express.static("public"));

// Store connected users
const users = new Map(); // userId -> socketId

io.on("connection", (socket) => {
  console.log("New client connected: ", socket.id);

  // Listen for user identification
  socket.on("register", (userId) => {
    users.set(userId, socket.id);
    console.log(`User ${userId} registered with socket ID ${socket.id}`);
  });

  // Listen for private messages
  socket.on("private_message", ({ toUserId, message }) => {
    const targetSocketId = users.get(toUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit("private_message", message);
    }
  });

  // Broadcast notifications to all
  socket.on("broadcast_notification", (data) => {
    socket.broadcast.emit("notification", data);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected: ", socket.id);
    for (const [userId, sId] of users.entries()) {
      if (sId === socket.id) {
        users.delete(userId);
        break;
      }
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});