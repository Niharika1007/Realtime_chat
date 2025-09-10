import { Router } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import Room from "../models/Room.js";
import Message from "../models/Message.js";

const router = Router();

// ----------------- Auth Middleware -----------------
function auth(req, res, next) {
  try {
    const bearer = req.headers.authorization || "";
    const token = req.cookies?.token || bearer.replace("Bearer ", "");

    if (!token) return res.status(401).json({ message: "Not authenticated" });

    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = decoded; // { id: ... }
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

// ----------------- Get All Rooms -----------------
router.get("/", auth, async (_req, res) => {
  try {
    const rooms = await Room.find().sort({ createdAt: -1 }).lean();
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------- Create a New Room -----------------
router.post("/", auth, async (req, res) => {
  try {
    const { name } = req.body || {};
    if (!name) return res.status(400).json({ message: "Name is required" });

    const room = await Room.create({ name, createdBy: req.user.id });
    res.status(201).json(room);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------- Get Messages in a Room -----------------
router.get("/:id/messages", auth, async (req, res) => {
  try {
    const msgs = await Message.find({ room: req.params.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("user", "username") // 👈 optional: include sender info
      .lean();

    res.json(msgs.reverse()); // oldest → newest
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
