import { Router } from "express";
import db from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { logStatus, notify } from "../helpers.js";

const router = Router();

const BASE_SELECT = `
  SELECT p.id, p.request_id, p.method, p.amount, p.reference_no, p.status,
         p.paid_at, p.verified_at, r.tracking_no, d.name AS document_type,
         u.full_name AS student_name, u.school_id, v.full_name AS verified_by_name
  FROM payments p
  JOIN document_requests r ON r.id = p.request_id
  JOIN document_types d ON d.id = r.document_type_id
  JOIN users u ON u.id = r.user_id
  LEFT JOIN users v ON v.id = p.verified_by`;

// STUDENT: submit manual GCash payment (reference number)
router.post("/", requireAuth, requireRole("student"), async (req, res, next) => {
  try {
    const requestId = Number(req.body.requestId);
    const referenceNo = String(req.body.referenceNo || "").trim().toUpperCase();

    if (!/^[A-Z0-9]{8,20}$/.test(referenceNo))
      return res.status(400).json({ message: "Enter a valid GCash reference number (8-20 letters/numbers)." });

    const [reqRows] = await db.query("SELECT * FROM document_requests WHERE id = ? AND user_id = ?", [
      requestId,
      req.user.id,
    ]);
    const request = reqRows[0];
    if (!request) return res.status(404).json({ message: "Request not found." });
    if (request.status !== "Pending Payment")
      return res.status(400).json({ message: "This request does not need payment." });

    const [pending] = await db.query(
      "SELECT id FROM payments WHERE request_id = ? AND status = 'Pending'",
      [requestId]
    );
    if (pending.length)
      return res.status(409).json({ message: "A payment is already waiting for cashier verification." });

    const [dup] = await db.query(
      "SELECT id FROM payments WHERE reference_no = ? AND status IN ('Pending','Verified')",
      [referenceNo]
    );
    if (dup.length) return res.status(409).json({ message: "This reference number was already used." });

    await db.query(
      "INSERT INTO payments (request_id, method, amount, reference_no) VALUES (?, 'GCash (Manual)', ?, ?)",
      [requestId, request.total_amount, referenceNo]
    );
    res.status(201).json({ message: "Payment submitted. Please wait for the cashier to verify it." });
  } catch (err) {
    next(err);
  }
});

// STUDENT: my payments
router.get("/mine", requireAuth, requireRole("student"), async (req, res, next) => {
  try {
    const [rows] = await db.query(`${BASE_SELECT} WHERE r.user_id = ? ORDER BY p.paid_at DESC`, [req.user.id]);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// CASHIER / ADMIN: all payments
router.get("/", requireAuth, requireRole("cashier", "admin"), async (req, res, next) => {
  try {
    const params = [];
    let where = "WHERE 1=1";
    if (req.query.status) {
      where += " AND p.status = ?";
      params.push(req.query.status);
    }
    const [rows] = await db.query(`${BASE_SELECT} ${where} ORDER BY p.paid_at DESC LIMIT 300`, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// CASHIER / ADMIN: today's summary
router.get("/summary/today", requireAuth, requireRole("cashier", "admin"), async (req, res, next) => {
  try {
    const [[row]] = await db.query(
      `SELECT
         COALESCE(SUM(CASE WHEN status='Verified' AND DATE(verified_at)=CURDATE() THEN amount END),0) AS collected_today,
         COALESCE(SUM(CASE WHEN status='Verified' AND DATE(verified_at)=CURDATE() THEN 1 END),0) AS verified_today,
         COALESCE(SUM(CASE WHEN status='Pending' THEN 1 END),0) AS pending_count,
         COALESCE(SUM(CASE WHEN status='Pending' THEN amount END),0) AS pending_amount
       FROM payments`
    );
    res.json(Object.fromEntries(Object.entries(row).map(([k, v]) => [k, Number(v)])));
  } catch (err) {
    next(err);
  }
});

// CASHIER / ADMIN: approve or reject
router.patch("/:id/verify", requireAuth, requireRole("cashier", "admin"), async (req, res, next) => {
  const conn = await db.getConnection();
  try {
    const action = req.body.action;
    const remarks = String(req.body.remarks || "").trim().slice(0, 255);
    if (!["approve", "reject"].includes(action))
      return res.status(400).json({ message: "Action must be approve or reject." });
    if (action === "reject" && !remarks)
      return res.status(400).json({ message: "Please give a reason for rejecting the payment." });

    const [rows] = await conn.query(
      `SELECT p.*, r.user_id, r.tracking_no, r.status AS request_status
       FROM payments p JOIN document_requests r ON r.id = p.request_id WHERE p.id = ?`,
      [req.params.id]
    );
    const payment = rows[0];
    if (!payment) return res.status(404).json({ message: "Payment not found." });
    if (payment.status !== "Pending")
      return res.status(400).json({ message: "This payment was already processed." });

    await conn.beginTransaction();

    if (action === "approve") {
      await conn.query("UPDATE payments SET status='Verified', verified_by=?, verified_at=NOW() WHERE id=?", [
        req.user.id,
        payment.id,
      ]);
      await conn.query("UPDATE document_requests SET status='Paid' WHERE id=?", [payment.request_id]);
      await logStatus(conn, payment.request_id, req.user.id, payment.request_status, "Paid", "GCash payment verified");
      await notify(conn, payment.user_id, `Payment for ${payment.tracking_no} verified. The registrar will process it.`);
    } else {
      await conn.query("UPDATE payments SET status='Rejected', verified_by=?, verified_at=NOW() WHERE id=?", [
        req.user.id,
        payment.id,
      ]);
      await notify(conn, payment.user_id, `Payment for ${payment.tracking_no} was rejected: ${remarks}. Please submit again.`);
    }

    await conn.commit();
    res.json({ message: action === "approve" ? "Payment verified." : "Payment rejected." });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

export default router;
