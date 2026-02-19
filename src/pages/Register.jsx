import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Auth.css";

const API = "http://localhost:8080";

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "STAFF",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    if (!form.fullName.trim()) return "Full name is required.";
    if (!form.email.trim()) return "Email is required.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return "Enter a valid email.";
    if (!form.password.trim()) return "Password is required.";
    if (form.password.trim().length < 4) return "Password must be at least 4 characters.";
    return "";
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    try {
      setLoading(true);

      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      };

      const res = await axios.post(`${API}/api/auth/register`, payload, {
        headers: { "Content-Type": "application/json" },
        // Don't throw automatically for non-2xx; we will handle
        validateStatus: () => true,
      });

      // ✅ If HTTP 2xx -> success (even if backend doesn't return {success:true})
      if (res.status >= 200 && res.status < 300) {
        // backend might return:
        // 1) {success:true, user:{...}}
        // 2) {user:{...}}
        // 3) user object directly {id, fullName,...}
        // 4) {message:"..."}
        const body = res.data;

        const user =
          body?.user ||
          (body?.id ? body : null);

        // Store user only if backend returned it
        if (user) {
          localStorage.setItem(
            "currentUser",
            JSON.stringify({
              id: user.id,
              fullName: user.fullName,
              email: user.email,
              role: user.role,
            })
          );
          setSuccess("Account created! Redirecting…");
          setTimeout(() => navigate("/dashboard"), 400);
        } else {
          // No user returned — still success
          setSuccess("Account created! Please login.");
          setTimeout(() => navigate("/login"), 600);
        }
        return;
      }

      // ❌ Non-2xx -> show backend error
      const msg =
        res.data?.message ||
        (typeof res.data === "string" ? res.data : "") ||
        `Registration failed (HTTP ${res.status}).`;

      setError(msg);

    } catch (err) {
      setError(
        err.response?.data?.message ||
          (typeof err.response?.data === "string" ? err.response.data : "") ||
          "An error occurred. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Register as a shop user</p>

        {error && <div className="auth-alert auth-alert-error">{error}</div>}
        {success && <div className="auth-alert auth-alert-success">{success}</div>}

        <form onSubmit={onSubmit} className="auth-form">
          <div className="auth-field">
            <label>Full Name</label>
            <input
              name="fullName"
              value={form.fullName}
              onChange={onChange}
              placeholder="e.g., Mohamed Shahid"
              autoComplete="name"
            />
          </div>

          <div className="auth-field">
            <label>Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              placeholder="e.g., shop@gmail.com"
              autoComplete="email"
            />
          </div>

          <div className="auth-field">
            <label>Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              placeholder="Create a password"
              autoComplete="new-password"
            />
          </div>

          <div className="auth-field">
            <label>Role</label>
            <select name="role" value={form.role} onChange={onChange}>
              <option value="OWNER">Owner</option>
              <option value="STAFF">Staff</option>
            </select>
          </div>

          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
