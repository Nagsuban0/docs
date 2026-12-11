import React, { useEffect, useState } from "react";
import { ClipboardList, Cog, PackageCheck, CircleCheckBig } from "lucide-react";
import { api } from "../../api";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import { formatDate } from "../../utils/format";

export default function RegistrarOverview() {
  const [requests, setRequests] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/requests").then(setRequests).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="dash-error">{error}</p>;
  if (!requests) return <p className="dash-empty">Loading...</p>;

  const count = (s) => requests.filter((r) => r.status === s).length;
  const queue = requests.filter((r) => ["Paid", "Processing", "Ready for Pickup"].includes(r.status));

  return (
    <>
      <div className="dash-page-head">
        <h1>Registrar Overview</h1>
        <p>Only paid requests appear here.</p>
      </div>

      <div className="dash-stats">
        <StatCard icon={ClipboardList} label="Paid - To Process" value={count("Paid")} tone="yellow" />
        <StatCard icon={Cog} label="Processing" value={count("Processing")} />
        <StatCard icon={PackageCheck} label="Ready for Pickup" value={count("Ready for Pickup")} tone="green" />
        <StatCard icon={CircleCheckBig} label="Released" value={count("Released")} tone="gray" />
      </div>

      <section className="dash-card">
        <div className="dash-card-head">
          <h2>Active Queue</h2>
        </div>

        {queue.length === 0 ? (
          <p className="dash-empty">No requests waiting. Paid requests will show up here.</p>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Tracking No.</th>
                  <th>Student</th>
                  <th>Document</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {queue.slice(0, 10).map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.tracking_no}</strong></td>
                    <td>{r.student_name}<small className="dash-sub">{r.school_id || ""}</small></td>
                    <td>{r.document_type} × {r.copies}</td>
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
