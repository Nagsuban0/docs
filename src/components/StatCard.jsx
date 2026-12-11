import React from "react";

export default function StatCard({ icon: Icon, label, value, hint, tone = "blue" }) {
  return (
    <div className="dash-stat">
      <span className={`dash-stat-icon ${tone}`}>
        <Icon size={22} />
      </span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
        {hint && <em>{hint}</em>}
      </div>
    </div>
  );
}
