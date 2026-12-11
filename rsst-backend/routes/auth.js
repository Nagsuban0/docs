import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });
}

function publicUser(u) {
  return {
    id: u.id,
    fullName: u.full_name,
    email: u.email,
    schoolId: u.school_id,
    role: u.role,
  };
}

// Student self-registration (role is always "student")
router.post("/register", async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const schoolId = String(req.body.schoolId || "").trim() || null;
    const password = String(req.body.password || "");

    if (!fullName) return res.status(400).json({ message: "Please enter your full name." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      return res.status(400).json({ message: "Please enter a valid email address." });
    if (password.length < 8)
      return res.status(400).json({ message: "Password must be at least 8 characters." });

    const [exists] = await db.query(
      "SELECT id FROM users WHERE email = ? OR (school_id IS NOT NULL AND school_id = ?)",
      [email, schoolId]
    );
    if (exists.length)
      return res.status(409).json({ message: "Email or School ID is already registered." });

    const hash = await bcrypt.hash(password, 10);
    await db.query(
      "INSERT INTO users (full_name, email, school_id, password_hash, role) VALUES (?, ?, ?, ?, 'student')",
      [fullName, email, schoolId, hash]
    );
    res.status(201).json({ message: "Account created. You can now login." });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const identifier = String(req.body.identifier || "").trim();
    const password = String(req.body.password || "");
    if (!identifier || !password)
      return res.status(400).json({ message: "Enter your email/School ID and password." });

    const [rows] = await db.query(
      "SELECT * FROM users WHERE email = ? OR school_id = ? LIMIT 1",
      [identifier.toLowerCase(), identifier]
    );
    const user = rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash)))
      return res.status(401).json({ message: "Invalid credentials." });
    if (!user.is_active)
      return res.status(403).json({ message: "This account is disabled. Contact the administrator." });

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [req.user.id]);
    if (!rows[0] || !rows[0].is_active)
      return res.status(401).json({ message: "Account not available." });
    res.json({ user: publicUser(rows[0]) });
  } catch (err) {
    next(err);
  }
});

export default router;
