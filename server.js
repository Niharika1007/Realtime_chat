// server.js
import express from "express";
import http from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import { config } from "./config.js";
import authRoutes from "./routes/auth.js";
import roomRoutes from "./routes/rooms.js";
import userRoutes from "./routes/users.js";
import registerSocketHandlers from "./socket.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: config.clientOrigin, credentials: true, methods: ["GET", "POST"] },
});

// ---------------- Middleware ----------------
app.use(cors({ origin: config.clientOrigin, credentials: true }));
app.use(helmet());
app.use(express.json());
app.use(cookieParser());

// ---------------- Routes ----------------
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/users", userRoutes);

// ---------------- Serve Frontend (Production only) ----------------
if (process.env.NODE_ENV === "production") {
  const buildPath = path.join(__dirname, "client", "build");
  app.use(express.static(buildPath));

  app.get("*", (req, res) => {
    res.sendFile(path.join(buildPath, "index.html"));
  });
}

// ---------------- Socket.IO ----------------
registerSocketHandlers(io);

// ---------------- MongoDB Connection ----------------
mongoose
  .connect(config.mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("✅ Connected to MongoDB Atlas");
    server.listen(config.port, () => {
      console.log(`🚀 Server running at http://localhost:${config.port}`);
    });
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err.message));
