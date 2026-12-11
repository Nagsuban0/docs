import { Router } from "express";
import bcrypt from "bcryptjs";
import db from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

// Overview numbers + charts data
router.get("/stats", async (req, res, next) => {
  try {
    const [[totals]] = await db.query(
      `SELECT COUNT(*) AS total_requests,
              COALESCE(SUM(status='Pending Payment'),0) AS pending_payment,
              COALESCE(SUM(status IN ('Paid','Processing')),0) AS in_progress,
              COALESCE(SUM(status='Ready for Pickup'),0) AS ready,
              COALESCE(SUM(status='Released'),0) AS released
       FROM document_requests`
    );
    const [[revenue]] = await db.query(
      "SELECT COALESCE(SUM(amount),0) AS total_revenue FROM payments WHERE status='Verified'"
    );
    const [[usersCount]] = await db.query(
      "SELECT COUNT(*) AS total_users, COALESCE(SUM(role='student'),0) AS students FROM users"
    );
    const [byDocument] = await db.query(
      `SELECT d.name, COUNT(r.id) AS total
       FROM document_types d LEFT JOIN document_requests r ON r.document_type_id = d.id
       GROUP BY d.id ORDER BY total DESC`
    );
    const [monthly] = await db.query(
      `SELECT DATE_FORMAT(verified_at, '%Y-%m') AS month, SUM(amount) AS revenue
       FROM payments WHERE status='Verified' AND verified_at IS NOT NULL
       GROUP BY month ORDER BY month DESC LIMIT 6`
    );
    // MySQL returns SUM() as strings, so convert to numbers for the frontend
    const toNumbers = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, Number(v)]));
    res.json({
      ...toNumbers(totals),
      ...toNumbers(revenue),
      ...toNumbers(usersCount),
      byDocument,
      monthly: monthly.reverse().map((m) => ({ month: m.month, revenue: Number(m.revenue) })),
    });
  } catch (err) {
    next(err);
  }
});

// Users
router.get("/users", async (req, res, next) => {
  try {
    const [rows] = await db.query(
      "SELECT id, full_name, email, school_id, role, is_active, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Create staff account (registrar / cashier / admin)
router.post("/users", async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const role = req.body.role;
    const password = String(req.body.password || "");

    if (!fullName) return res.status(400).json({ message: "Full name is required." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      return res.status(400).json({ message: "Enter a valid email." });
    if (!["registrar", "cashier", "admin"].includes(role))
      return res.status(400).json({ message: "Role must be registrar, cashier or admin." });
    if (password.length < 8)
      return res.status(400).json({ message: "Password must be at least 8 characters." });

    const [exists] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (exists.length) return res.status(409).json({ message: "Email is already in use." });

    const hash = await bcrypt.hash(password, 10);
    await db.query(
      "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      [fullName, email, hash, role]
    );
    res.status(201).json({ message: "Staff account created." });
  } catch (err) {
    next(err);
  }
});

// Enable/disable account or reset password
router.patch("/users/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (id === req.user.id)
      return res.status(400).json({ message: "You cannot change your own account here." });

    if (typeof req.body.isActive === "boolean") {
      await db.query("UPDATE users SET is_active = ? WHERE id = ?", [req.body.isActive ? 1 : 0, id]);
    }
    if (req.body.newPassword) {
      if (String(req.body.newPassword).length < 8)
        return res.status(400).json({ message: "Password must be at least 8 characters." });
      const hash = await bcrypt.hash(String(req.body.newPassword), 10);
      await db.query("UPDATE users SET password_hash = ? WHERE id = ?", [hash, id]);
    }
    res.json({ message: "User updated." });
  } catch (err) {
    next(err);
  }
});

// Document types & fees
router.get("/document-types", async (req, res, next) => {
  try {
    const [rows] = await db.query("SELECT * FROM document_types ORDER BY id");
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post("/document-types", async (req, res, next) => {
  try {
    const { name, description, fee, processingDays } = req.body;
    if (!String(name || "").trim()) return res.status(400).json({ message: "Name is required." });
    if (!(Number(fee) >= 0)) return res.status(400).json({ message: "Fee must be 0 or more." });
    await db.query(
      "INSERT INTO document_types (name, description, fee, processing_days) VALUES (?, ?, ?, ?)",
      [String(name).trim(), description || null, Number(fee), Number(processingDays) || 3]
    );
    res.status(201).json({ message: "Document added." });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Document name already exists." });
    next(err);
  }
});

router.put("/document-types/:id", async (req, res, next) => {
  try {
    const { name, description, fee, processingDays, isActive } = req.body;
    if (!(Number(fee) >= 0)) return res.status(400).json({ message: "Fee must be 0 or more." });
    await db.query(
      `UPDATE document_types SET name = ?, description = ?, fee = ?, processing_days = ?, is_active = ? WHERE id = ?`,
      [String(name).trim(), description || null, Number(fee), Number(processingDays) || 3, isActive ? 1 : 0, req.params.id]
    );
    res.json({ message: "Document updated." });
  } catch (err) {
    next(err);
  }
});

// Audit log
router.get("/logs", async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT l.id, l.old_status, l.new_status, l.remarks, l.created_at,
              r.tracking_no, u.full_name AS changed_by
       FROM request_logs l
       JOIN document_requests r ON r.id = l.request_id
       LEFT JOIN users u ON u.id = l.changed_by
       ORDER BY l.created_at DESC, l.id DESC LIMIT 200`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;
