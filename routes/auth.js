import { Router } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import User from "../models/User.js";

const router = Router();

// 🔑 Utility: create JWT token
function createToken(user) {
  return jwt.sign({ id: user._id, username: user.username }, config.jwtSecret, {
    expiresIn: "7d",
  });
}

// ✅ Register a new user
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // check if user exists
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({ username, email, password });
    const token = createToken(user);

    res
      .cookie("token", token, {
        httpOnly: true,
        secure: false, // change to true in production (HTTPS)
        sameSite: "strict",
      })
      .status(201)
      .json({ id: user._id, username: user.username, email: user.email });
  } catch (err) {
    console.error("❌ Register error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Login user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = createToken(user);

    res
      .cookie("token", token, {
        httpOnly: true,
        secure: false, // change to true in production
        sameSite: "strict",
      })
      .json({ id: user._id, username: user.username, email: user.email });
  } catch (err) {
    console.error("❌ Login error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Logout
router.post("/logout", (req, res) => {
  res.clearCookie("token").json({ message: "Logged out successfully" });
});

export default router;
