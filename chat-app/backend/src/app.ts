import express from "express";
import { Server } from "socket.io";
import http from "http";
import cors from "cors";
import { initDB } from "./db";

import authRoutes from "./routes/auth.routes";
import { errorHandler } from "./middlewares/errorHandler";
import cookieParser from "cookie-parser";

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:8080"],
    credentials: true,
  }),
);
app.use(cookieParser());

app.use("/auth", authRoutes);

await initDB();

app.use(errorHandler);

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:8080",
  },
});

interface Socket {
  room: string;
  userId: string;
}

interface User {
  socket: string | null;
  username: string;
  status: "online" | "offline";
  room: string;
  isTyping: boolean;
}

const rooms: string[] = [];
const sockets: Map<string, Socket> = new Map();
const users: Map<string, User> = new Map();

io.on("connection", (socket) => {
  console.log("user connected", socket.id);

  socket.on("create", (message, cb) => {
    if (!message?.roomId)
      return cb({ success: false, message: "missing room id" });

    if (rooms.includes(message.roomId))
      return cb({ success: false, message: "room id already exists" });

    rooms.push(message.roomId);
    socket.join(message.roomId);

    sockets.set(socket.id, {
      room: message.roomId,
      userId: message.userId,
    });

    const user = users.get(message.userId);

    users.set(message.userId, {
      socket: socket.id,
      status: "online",
      username: message.username,
      isTyping: false,
      room: message.roomId,
    });

    if (user) {
      io.to(user.room).emit(
        "user-status",
        Array.from(users, ([id, user]) => ({ id, ...user })).filter(
          (u) => u.room === user.room,
        ),
      );
    }
    io.emit("new-room", rooms);

    cb({
      success: true,
      message: "room created",
      rooms,
      users: Array.from(users, ([id, user]) => ({ id, ...user })).filter(
        (user) => user.room === message.roomId,
      ),
    });
  });

  socket.on("join", (message, cb) => {
    if (!message?.roomId)
      return cb({ success: false, message: "missing room id" });

    if (!rooms.includes(message.roomId))
      return cb({
        success: false,
        message: "room with given id does not exist",
      });

    const user = users.get(message.userId);

    socket.join(message.roomId);

    users.set(message.userId, {
      socket: socket.id,
      status: "online",
      username: message.username,
      isTyping: false,
      room: message.roomId,
    });

    if (user) {
      io.to(user.room).emit(
        "user-status",
        Array.from(users, ([id, user]) => ({ id, ...user })).filter(
          (u) => u.room === user.room,
        ),
      );
    }

    io.to(message.roomId).emit(
      "user-status",
      Array.from(users, ([id, user]) => ({ id, ...user })).filter(
        (user) => user.room === message.roomId,
      ),
    );

    const exisitingSocket = sockets.get(socket.id);

    if (exisitingSocket) {
      socket.leave(exisitingSocket.room);

      io.to(exisitingSocket.room).emit(
        "user-status",
        Array.from(users, ([id, user]) => ({ id, ...user })).filter(
          (user) => user.room === exisitingSocket.room,
        ),
      );
    }

    sockets.set(socket.id, {
      room: message.roomId,
      userId: message.userId,
    });

    cb({
      success: true,
      message: "successfully joined room",
      rooms,
      users: Array.from(users, ([id, user]) => ({ id, ...user })).filter(
        (user) => user.room === message.roomId,
      ),
    });
  });

  socket.on("message", (message) => {
    const socketInfo = sockets.get(socket.id);

    if (!socketInfo) return socket.disconnect();

    const { username } = users.get(socketInfo.userId)!;

    io.to(socketInfo.room).emit("message", {
      ...message,
      user: {
        username,
        id: socketInfo.userId,
      },
    });
  });

  socket.on("typing", (message) => {
    const socketInfo = sockets.get(socket.id);

    if (!socketInfo) return socket.disconnect();
    const user = users.get(message.id);

    if (!user) return;

    users.set(message.id, {
      ...user,
      isTyping: message.isTyping,
    });

    io.to(socketInfo.room).emit(
      "typing",
      Array.from(users, ([id, user]) => ({ id, ...user })).filter(
        (user) => user.room === socketInfo.room,
      ),
    );
  });

  socket.on("disconnect", (reason) => {
    console.log("disconnected", reason, socket.id);

    const s = sockets.get(socket.id);
    if (!s) return;

    const user = users.get(s.userId);
    if (!user) return;

    sockets.delete(socket.id);
    users.set(s.userId, { ...user, status: "offline" });

    io.to(s.room).emit(
      "user-status",
      Array.from(users, ([id, user]) => ({ id, ...user })).filter(
        (user) => user.room === s.room,
      ),
    );
  });
});

server.listen("3000", () => {
  console.log("listening on 3000");
});
