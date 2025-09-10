// server/socket.js
import jwt from "jsonwebtoken";
import cookie from "cookie";
import { config } from "./config.js";
import Message from "./models/Message.js";
import Room from "./models/Room.js";
import User from "./models/User.js";

export default function registerSocketHandlers(io) {
  io.use((socket, next) => {
    try {
      const raw = socket.handshake.headers.cookie || "";
      const { token } = cookie.parse(raw || {});
      if (!token) return next();
      const payload = jwt.verify(token, config.jwtSecret);
      socket.user = { id: payload.id, username: payload.username };
      next();
    } catch {
      next();
    }
  });

  io.on("connection", (socket) => {
    console.log("🔌 New client connected:", socket.id, socket.user?.username);

    socket.on("room:join", async ({ roomId }) => {
      try {
        const room = await Room.findById(roomId);
        if (!room) return socket.emit("error", "Room not found");

        socket.join(roomId);

        const lastMessages = await Message.find({ room: roomId })
          .sort({ createdAt: -1 })
          .limit(25)
          .populate("user", "username")
          .lean();

        socket.emit("room:history", lastMessages.reverse());
      } catch (err) {
        console.error(err);
      }
    });

    socket.on("room:leave", ({ roomId }) => {
      socket.leave(roomId);
    });

    socket.on("chat:send", async ({ roomId, text, username }) => {
      if (!text || !roomId) return;

      const userRef = socket.user?.id ? await User.findById(socket.user.id) : null;

      const message = await Message.create({
        room: roomId,
        user: userRef?._id || null,
        usernameSnapshot: userRef?.username || username || "Guest",
        content: text,
      });

      const payload = {
        _id: message._id,
        room: message.room,
        content: message.content,
        createdAt: message.createdAt,
        user: userRef ? { _id: userRef._id, username: userRef.username } : null,
        usernameSnapshot: message.usernameSnapshot,
      };

      io.to(roomId).emit("chat:new", payload);
    });

    socket.on("disconnect", () => {
      console.log("❎ Client disconnected:", socket.id);
    });
  });
}
