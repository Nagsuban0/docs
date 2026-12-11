import React, { useEffect, useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { Bell, LogOut, Menu, X, House } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";
import { MENUS, ROLE_LABEL } from "./menus";
import { formatDateTime } from "../utils/format";
import "../dashboard.css";

// One layout for all 4 roles. Only the menu (and pages) differ.
export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [notes, setNotes] = useState([]);

  const menu = MENUS[user.role] || [];
  const unread = notes.filter((n) => !n.is_read).length;

  useEffect(() => {
    api("/notifications/mine").then(setNotes).catch(() => {});
  }, []);

  async function toggleBell() {
    const opening = !bellOpen;
    setBellOpen(opening);
    if (opening && unread > 0) {
      await api("/notifications/read-all", { method: "PATCH" }).catch(() => {});
      // keep showing which were new until the panel closes
      setTimeout(() => setNotes((n) => n.map((x) => ({ ...x, is_read: 1 }))), 1500);
    }
  }

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="dash-shell">
      <aside className={`dash-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="dash-brand">
          <img src="/images/logo.jpg" alt="RSST" />
          <div>
            <strong>RSST</strong>
            <small>{ROLE_LABEL[user.role]} Portal</small>
          </div>
          <button className="dash-icon-btn dash-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="dash-nav">
          {menu.map(({ label, to, icon: Icon, end, soon }) =>
            soon ? (
              <span key={label} className="dash-link is-soon" title="Coming soon">
                <Icon size={18} />
                <span>{label}</span>
                <em>Soon</em>
              </span>
            ) : (
              <NavLink
                key={label}
                to={to}
                end={end}
                className={({ isActive }) => `dash-link ${isActive ? "active" : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            )
          )}
        </nav>

        <Link to="/" className="dash-link dash-home-link">
          <House size={18} />
          <span>Back to Website</span>
        </Link>
      </aside>

      {sidebarOpen && <div className="dash-backdrop" onClick={() => setSidebarOpen(false)} />}

      <div className="dash-main">
        <header className="dash-topbar">
          <button className="dash-icon-btn dash-burger" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu size={21} />
          </button>

          <div className="dash-welcome">
            <small>Welcome back,</small>
            <strong>{user.fullName}</strong>
          </div>

          <div className="dash-topbar-right">
            <div className="dash-bell-wrap">
              <button className="dash-icon-btn" onClick={toggleBell} aria-label="Notifications">
                <Bell size={20} />
                {unread > 0 && <span className="dash-bell-count">{unread}</span>}
              </button>

              {bellOpen && (
                <div className="dash-bell-panel">
                  <h4>Notifications</h4>
                  {notes.length === 0 && <p className="dash-empty">No notifications yet.</p>}
                  {notes.slice(0, 8).map((n) => (
                    <div key={n.id} className={`dash-note ${n.is_read ? "" : "unread"}`}>
                      <p>{n.message}</p>
                      <small>{formatDateTime(n.created_at)}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button className="dash-logout" onClick={handleLogout}>
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="dash-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
