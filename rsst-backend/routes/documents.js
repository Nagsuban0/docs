import { Router } from "express";
import db from "../db.js";

const router = Router();

// Public list of active documents (used by Home + student request form)
router.get("/", async (req, res, next) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, description, fee, processing_days FROM document_types WHERE is_active = 1 ORDER BY id"
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;
