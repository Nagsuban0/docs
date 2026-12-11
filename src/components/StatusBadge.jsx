import React from "react";

const CLASS = {
  "Pending Payment": "warn",
  Paid: "info",
  Processing: "info",
  "Ready for Pickup": "ok",
  Released: "done",
  Rejected: "bad",
  // payment statuses
  Pending: "warn",
  Verified: "ok",
};

export default function StatusBadge({ status }) {
  return <span className={`dash-badge ${CLASS[status] || "info"}`}>{status}</span>;
}
