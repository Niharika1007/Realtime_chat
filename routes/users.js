import { Router } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import User from "../models/User.js";

const router = Router();

// Middleware for authentication
async function auth(req, res, next) {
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

// ✅ Get logged-in user profile
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get all users (admin/debugging/demo)
router.get("/", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
