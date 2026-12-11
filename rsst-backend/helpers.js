import db from "./db.js";

// Records every status change (audit trail).
export async function logStatus(conn, requestId, changedBy, oldStatus, newStatus, remarks = null) {
  await conn.query(
    "INSERT INTO request_logs (request_id, changed_by, old_status, new_status, remarks) VALUES (?, ?, ?, ?, ?)",
    [requestId, changedBy, oldStatus, newStatus, remarks]
  );
}

export async function notify(conn, userId, message) {
  await conn.query("INSERT INTO notifications (user_id, message) VALUES (?, ?)", [userId, message]);
}

export function makeTrackingNo() {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `RSST-${year}-${rand}`;
}

export { db };
