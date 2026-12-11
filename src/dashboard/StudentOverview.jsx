import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Clock3, PackageCheck, Wallet } from "lucide-react";
import { api } from "../../api";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import { peso, formatDate } from "../../utils/format";

export default function StudentOverview() {
  const [requests, setRequests] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/requests/mine").then(setRequests).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="dash-error">{error}</p>;
  if (!requests) return <p className="dash-empty">Loading...</p>;

  const unpaid = requests.filter((r) => r.status === "Pending Payment");
  const active = requests.filter((r) => ["Paid", "Processing"].includes(r.status));
  const ready = requests.filter((r) => r.status === "Ready for Pickup");
  const amountDue = unpaid.reduce((sum, r) => sum + Number(r.total_amount), 0);

  return (
    <>
      <div className="dash-page-head">
        <h1>My Overview</h1>
        <p>Track your document requests and payments in one place.</p>
      </div>

      <div className="dash-stats">
        <StatCard icon={FileText} label="Total Requests" value={requests.length} />
        <StatCard icon={Clock3} label="In Progress" value={active.length} tone="yellow" />
        <StatCard icon={PackageCheck} label="Ready for Pickup" value={ready.length} tone="green" />
        <StatCard icon={Wallet} label="Amount Due" value={peso(amountDue)} hint={`${unpaid.length} unpaid`} tone="red" />
      </div>

      <section className="dash-card">
        <div className="dash-card-head">
          <h2>Recent Requests</h2>
        </div>

        {requests.length === 0 ? (
          <p className="dash-empty">
            You have no requests yet. The “New Request” page is coming next.
          </p>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Tracking No.</th>
                  <th>Document</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {requests.slice(0, 8).map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.tracking_no}</strong></td>
                    <td>{r.document_type} × {r.copies}</td>
                    <td>{peso(r.total_amount)}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>{formatDate(r.created_at)}</td>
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
