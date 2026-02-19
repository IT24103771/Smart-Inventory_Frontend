import React, { useEffect, useMemo, useState } from "react";
import "../styles/AdminPanel.css";

const API = "http://localhost:8080";

export default function UsersAdminPage() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(null); // user object
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    role: "STAFF",
    status: "ACTIVE",
    newPassword: "",
  });

  const load = async () => {
    try {
      setError("");
      const res = await fetch(`${API}/api/admin/users`);
      if (!res.ok) throw new Error("Failed to load users");
      setUsers(await res.json());
    } catch (e) {
      setError(e.message || "Error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (u) => {
    setEditing(u);
    setForm({
      fullName: u.fullName || "",
      email: u.email || "",
      role: u.role || "STAFF",
      status: u.status || "ACTIVE",
      newPassword: "",
    });
  };

  const closeEdit = () => {
    setEditing(null);
    setForm({
      fullName: "",
      email: "",
      role: "STAFF",
      status: "ACTIVE",
      newPassword: "",
    });
  };

  const save = async () => {
    if (!editing) return;
    try {
      setSaving(true);
      setError("");

      const res = await fetch(`${API}/api/admin/users/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Update failed");
      }

      closeEdit();
      await load();
    } catch (e) {
      setError(e.message || "Error");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (u) => {
    try {
      setError("");
      const next = u.status === "ACTIVE" ? "DEACTIVATED" : "ACTIVE";
      const res = await fetch(`${API}/api/admin/users/${u.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (!res.ok) throw new Error("Status update failed");
      await load();
    } catch (e) {
      setError(e.message || "Error");
    }
  };

  const del = async (u) => {
    const ok = window.confirm(`Delete user: ${u.fullName} (${u.email}) ?`);
    if (!ok) return;

    try {
      setError("");
      const res = await fetch(`${API}/api/admin/users/${u.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      await load();
    } catch (e) {
      setError(e.message || "Error");
    }
  };

  const activeCount = useMemo(
    () => users.filter((u) => u.status === "ACTIVE").length,
    [users]
  );

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Users</h2>
          <p className="muted">
            Total: {users.length} • Active: {activeCount}
          </p>
        </div>
        <button className="btn" onClick={load}>Refresh</button>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th style={{ width: 220 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.fullName}</td>
                <td>{u.email}</td>
                <td><span className="pill">{u.role}</span></td>
                <td>
                  <span className={u.status === "ACTIVE" ? "pill ok" : "pill warn"}>
                    {u.status}
                  </span>
                </td>
                <td className="actions">
                  <button className="btn small" onClick={() => openEdit(u)}>Edit</button>
                  <button className="btn small ghost" onClick={() => toggleStatus(u)}>
                    {u.status === "ACTIVE" ? "Deactivate" : "Activate"}
                  </button>
                  <button className="btn small danger" onClick={() => del(u)}>Delete</button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan="5" className="muted" style={{ padding: 16 }}>
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="modal-backdrop" onClick={closeEdit}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Edit User</h3>
              <button className="x" onClick={closeEdit}>✕</button>
            </div>

            <div className="grid">
              <label>
                Full Name
                <input
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </label>

              <label>
                Email
                <input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>

              <label>
                Role
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="OWNER">OWNER</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="STAFF">STAFF</option>
                </select>
              </label>

              <label>
                Status
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="DEACTIVATED">DEACTIVATED</option>
                </select>
              </label>

              <label className="span2">
                New Password (optional)
                <input
                  type="password"
                  value={form.newPassword}
                  onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                />
              </label>
            </div>

            <div className="modal-actions">
              <button className="btn ghost" onClick={closeEdit}>Cancel</button>
              <button className="btn" onClick={save} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
