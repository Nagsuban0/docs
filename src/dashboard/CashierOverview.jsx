import React, { useEffect, useState } from "react";
import { Banknote, CircleCheckBig, Hourglass, Coins } from "lucide-react";
import { api } from "../../api";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import { peso, formatDateTime } from "../../utils/format";

export default function CashierOverview() {
  const [summary, setSummary] = useState(null);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api("/payments/summary/today"), api("/payments?status=Pending")])
      .then(([s, p]) => {
        setSummary(s);
        setPending(p);
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="dash-error">{error}</p>;
  if (!summary || !pending) return <p className="dash-empty">Loading...</p>;

  return (
    <>
      <div className="dash-page-head">
        <h1>Cashier Overview</h1>
        <p>GCash payments waiting for verification.</p>
      </div>

      <div className="dash-stats">
        <StatCard icon={Banknote} label="Collected Today" value={peso(summary.collected_today)} tone="green" />
        <StatCard icon={CircleCheckBig} label="Verified Today" value={summary.verified_today} />
        <StatCard icon={Hourglass} label="Pending Payments" value={summary.pending_count} tone="yellow" />
        <StatCard icon={Coins} label="Pending Amount" value={peso(summary.pending_amount)} tone="red" />
      </div>

      <section className="dash-card">
        <div className="dash-card-head">
          <h2>Waiting for Verification</h2>
        </div>

        {pending.length === 0 ? (
          <p className="dash-empty">No pending payments right now.</p>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Tracking No.</th>
                  <th>Student</th>
                  <th>GCash Ref. No.</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {pending.slice(0, 10).map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.tracking_no}</strong></td>
                    <td>{p.student_name}</td>
                    <td>{p.reference_no}</td>
                    <td>{peso(p.amount)}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td>{formatDateTime(p.paid_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
