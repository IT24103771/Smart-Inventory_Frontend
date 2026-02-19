import React, { useMemo, useState } from "react";
import "../styles/AdminPanel.css";
import UsersAdminPage from "./UsersAdminPage";
import MailsAdminPage from "./MailsAdminPage";

export default function AdminPanel() {
  const [tab, setTab] = useState("users");

  const me = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  if (!me) {
    return (
      <div className="admin-wrap">
        <div className="admin-card">
          <h2>Admin Panel</h2>
          <p>Please login first.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="brand">
          <div className="logo">SI</div>
          <div>
            <div className="brand-title">SmartInventory</div>
            <div className="brand-sub">Admin Panel</div>
          </div>
        </div>

        <div className="me">
          <div className="me-name">{me.fullName}</div>
          <div className="me-email">{me.email}</div>
          <div className="me-role">{me.role}</div>
        </div>

        <nav className="nav">
          <button
            className={tab === "users" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("users")}
          >
            Users
          </button>
          <button
            className={tab === "mails" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("mails")}
          >
            Internal Mails
          </button>
        </nav>
      </aside>

      <main className="admin-main">
        {tab === "users" && <UsersAdminPage />}
        {tab === "mails" && <MailsAdminPage me={me} />}
      </main>
    </div>
  );
}
