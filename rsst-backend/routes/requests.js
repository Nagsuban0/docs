import { Router } from "express";
import db from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { logStatus, notify, makeTrackingNo } from "../helpers.js";

const router = Router();

// Allowed status moves for registrar/admin
const TRANSITIONS = {
  Paid: ["Processing", "Rejected"],
  Processing: ["Ready for Pickup", "Rejected"],
  "Ready for Pickup": ["Released"],
};

const BASE_SELECT = `
  SELECT r.id, r.tracking_no, r.purpose, r.copies, r.total_amount, r.status, r.remarks,
         r.created_at, r.updated_at, d.name AS document_type,
         u.full_name AS student_name, u.school_id
  FROM document_requests r
  JOIN document_types d ON d.id = r.document_type_id
  JOIN users u ON u.id = r.user_id`;

// PUBLIC: track by tracking number (limited info only)
router.get("/track/:trackingNo", async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT r.tracking_no, d.name AS document_type, r.status, r.created_at, r.updated_at
       FROM document_requests r JOIN document_types d ON d.id = r.document_type_id
       WHERE r.tracking_no = ?`,
      [req.params.trackingNo.trim().toUpperCase()]
    );
    if (!rows[0]) return res.status(404).json({ message: "Tracking number not found." });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// STUDENT: create a request
router.post("/", requireAuth, requireRole("student"), async (req, res, next) => {
  const conn = await db.getConnection();
  try {
    const documentTypeId = Number(req.body.documentTypeId);
    const copies = Math.min(Math.max(parseInt(req.body.copies, 10) || 1, 1), 10);
    const purpose = String(req.body.purpose || "").trim().slice(0, 255);

    if (!purpose) return res.status(400).json({ message: "Please state the purpose of your request." });

    const [docs] = await conn.query(
      "SELECT id, name, fee FROM document_types WHERE id = ? AND is_active = 1",
      [documentTypeId]
    );
    if (!docs[0]) return res.status(400).json({ message: "Please choose a valid document." });

    const total = Number(docs[0].fee) * copies;
    const trackingNo = makeTrackingNo();

    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO document_requests (tracking_no, user_id, document_type_id, purpose, copies, total_amount)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [trackingNo, req.user.id, documentTypeId, purpose, copies, total]
    );
    await logStatus(conn, result.insertId, req.user.id, null, "Pending Payment", "Request submitted");
    await notify(conn, req.user.id, `Request ${trackingNo} created. Please pay ₱${total.toFixed(2)} via GCash.`);
    await conn.commit();

    res.status(201).json({ id: result.insertId, trackingNo, totalAmount: total });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

// STUDENT: my requests
router.get("/mine", requireAuth, requireRole("student"), async (req, res, next) => {
  try {
    const [rows] = await db.query(`${BASE_SELECT} WHERE r.user_id = ? ORDER BY r.created_at DESC`, [req.user.id]);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// REGISTRAR / ADMIN: queue (registrar only sees paid requests onwards)
router.get("/", requireAuth, requireRole("registrar", "admin"), async (req, res, next) => {
  try {
    const params = [];
    let where = "WHERE 1=1";
    if (req.user.role === "registrar") where += " AND r.status <> 'Pending Payment'";
    if (req.query.status) {
      where += " AND r.status = ?";
      params.push(req.query.status);
    }
    if (req.query.q) {
      where += " AND (r.tracking_no LIKE ? OR u.full_name LIKE ? OR u.school_id LIKE ?)";
      const like = `%${req.query.q}%`;
      params.push(like, like, like);
    }
    const [rows] = await db.query(`${BASE_SELECT} ${where} ORDER BY r.created_at DESC LIMIT 200`, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Details + history (owner or staff)
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await db.query(`${BASE_SELECT} WHERE r.id = ?`, [req.params.id]);
    const request = rows[0];
    if (!request) return res.status(404).json({ message: "Request not found." });

    if (req.user.role === "student") {
      const [own] = await db.query("SELECT id FROM document_requests WHERE id = ? AND user_id = ?", [
        req.params.id,
        req.user.id,
      ]);
      if (!own[0]) return res.status(403).json({ message: "You do not have access to this." });
    }

    const [logs] = await db.query(
      `SELECT l.old_status, l.new_status, l.remarks, l.created_at, u.full_name AS changed_by
       FROM request_logs l LEFT JOIN users u ON u.id = l.changed_by
       WHERE l.request_id = ? ORDER BY l.created_at, l.id`,
      [req.params.id]
    );
    res.json({ ...request, logs });
  } catch (err) {
    next(err);
  }
});

// REGISTRAR / ADMIN: update status
router.patch("/:id/status", requireAuth, requireRole("registrar", "admin"), async (req, res, next) => {
  const conn = await db.getConnection();
  try {
    const { status, remarks } = req.body;
    const [rows] = await conn.query("SELECT * FROM document_requests WHERE id = ?", [req.params.id]);
    const request = rows[0];
    if (!request) return res.status(404).json({ message: "Request not found." });

    const allowed = TRANSITIONS[request.status] || [];
    if (!allowed.includes(status))
      return res.status(400).json({
        message: `Cannot change from "${request.status}" to "${status}".`,
      });
    if (status === "Rejected" && !String(remarks || "").trim())
      return res.status(400).json({ message: "Please provide a reason for rejecting." });

    await conn.beginTransaction();
    await conn.query("UPDATE document_requests SET status = ?, remarks = ? WHERE id = ?", [
      status,
      remarks ? String(remarks).slice(0, 255) : null,
      request.id,
    ]);
    await logStatus(conn, request.id, req.user.id, request.status, status, remarks || null);
    await notify(conn, request.user_id, `Your request ${request.tracking_no} is now: ${status}.`);
    await conn.commit();

    res.json({ message: "Status updated.", status });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

export default router;
