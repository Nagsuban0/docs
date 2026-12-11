import React, { useEffect, useState } from "react";
import { FileText, Banknote, Hourglass, Users } from "lucide-react";
import { api } from "../../api";
import StatCard from "../../components/StatCard";
import { peso } from "../../utils/format";

function Bars({ items, valueKey, labelKey, format = (v) => v }) {
  const max = Math.max(...items.map((i) => i[valueKey]), 1);
  return (
    <div className="dash-bars">
      {items.map((i) => (
        <div className="dash-bar-row" key={i[labelKey]}>
          <span className="dash-bar-label">{i[labelKey]}</span>
          <div className="dash-bar-track">
            <div className="dash-bar-fill" style={{ width: `${(i[valueKey] / max) * 100}%` }} />
          </div>
          <strong>{format(i[valueKey])}</strong>
        </div>
      ))}
    </div>
  );
}

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/admin/stats").then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="dash-error">{error}</p>;
  if (!stats) return <p className="dash-empty">Loading...</p>;

  return (
    <>
      <div className="dash-page-head">
        <h1>Admin Overview</h1>
        <p>School-wide document request summary.</p>
      </div>

      <div className="dash-stats">
        <StatCard icon={FileText} label="Total Requests" value={stats.total_requests} />
        <StatCard icon={Banknote} label="Total Revenue" value={peso(stats.total_revenue)} tone="green" />
        <StatCard icon={Hourglass} label="Awaiting Payment" value={stats.pending_payment} tone="yellow" />
        <StatCard icon={Users} label="Students" value={stats.students} hint={`${stats.total_users} total users`} tone="gray" />
      </div>

      <div className="dash-two-col">
        <section className="dash-card">
          <div className="dash-card-head"><h2>Most Requested Documents</h2></div>
          {stats.byDocument.length === 0 ? (
            <p className="dash-empty">No data yet.</p>
          ) : (
            <Bars items={stats.byDocument} valueKey="total" labelKey="name" />
          )}
        </section>

        <section className="dash-card">
          <div className="dash-card-head"><h2>Monthly Revenue</h2></div>
          {stats.monthly.length === 0 ? (
            <p className="dash-empty">No verified payments yet.</p>
          ) : (
            <Bars items={stats.monthly} valueKey="revenue" labelKey="month" format={peso} />
          )}
        </section>
      </div>
    </>
  );
}
