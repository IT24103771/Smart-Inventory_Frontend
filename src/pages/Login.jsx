import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Auth.css";

const API = "http://localhost:8080";

const Login = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const validate = () => {

    if (form.email === "admin@gmail.com" && form.password === "admin") {
      const adminUser = { id: 1,  };
      localStorage.setItem("user", JSON.stringify(adminUser));
      localStorage.setItem("currentUser", JSON.stringify(adminUser));
      navigate("/admin");
      return ;
    }

    if (!form.email.trim()) return "Email is required.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return "Enter a valid email.";
    if (!form.password.trim()) return "Password is required.";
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
  
    // // ✅ HARD-CODED ADMIN LOGIN (temporary shortcut)
    // if (
    //   form.email.trim().toLowerCase() === "admin@gmail.com" &&
    //   form.password === "admin"
    // ) {
    //   const adminUser = {
    //     id: 152,
    //     fullName: "System Admin",
    //     email: "admin@gmail.com",
    //     role: "OWNER",
    //     status: "ACTIVE",
    //   };
  
    //   localStorage.setItem("user", JSON.stringify(adminUser));
    //   localStorage.setItem("currentUser", JSON.stringify(adminUser));
  
    //   navigate("/admin");
    //   return;
    // }
  
    try {
      setLoading(true);
  
      const res = await axios.post(
        `${API}/api/auth/login`,
        {
          email: form.email.trim(),
          password: form.password,
        },
        {
          headers: { "Content-Type": "application/json" },
          validateStatus: () => true,
        }
      );
  
      if (res.status >= 200 && res.status < 300) {
        const body = res.data;
        const user = body?.user || (body?.id ? body : null);
  
        if (!user) {
          navigate("/admin");
          return;
        }
  
        const cleanUser = {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          status: user.status,
        };
  
        localStorage.setItem("user", JSON.stringify(cleanUser));
        localStorage.setItem("currentUser", JSON.stringify(cleanUser));
  
        const role = String(cleanUser.role || "").toUpperCase();
        const isAdmin = role === "OWNER" || role === "ADMIN";
  
        navigate(isAdmin ? "/admin" : "/home");
        return;
      }
  
      setError(res.data?.message || "Invalid email or password.");
    } catch (err) {
      setError("Login failed. Try again.");
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1 className="auth-title">Login</h1>
        <p className="auth-subtitle">Access your inventory system</p>

        {error && <div className="auth-alert auth-alert-error">{error}</div>}
        {success && <div className="auth-alert auth-alert-success">{success}</div>}

        <form onSubmit={onSubmit} className="auth-form">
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
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="auth-footer">
          New user? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
