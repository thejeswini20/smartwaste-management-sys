import jwt from "jsonwebtoken";
import { User, hashPassword } from "../models/User.js";
import { JWT_SECRET } from "../middleware/auth.js";

function signToken(user) {
  return jwt.sign(
    { sub: String(user._id), username: user.username },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export async function register(req, res) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "username and password required" });
    }
    const passwordHash = await hashPassword(password);
    const user = await User.create({ username, passwordHash });
    const token = signToken(user);
    res.status(201).json({ token, user: { id: user._id, username: user.username } });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ error: "Username already exists" });
    }
    res.status(500).json({ error: "Registration failed" });
  }
}

export async function login(req, res) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "username and password required" });
    }
    const user = await User.findOne({ username });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = signToken(user);
    res.json({ token, user: { id: user._id, username: user.username } });
  } catch {
    res.status(500).json({ error: "Login failed" });
  }
}

export async function me(req, res) {
  res.json({ user: req.user });
}
