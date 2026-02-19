import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Home.css";

const API = "http://localhost:8080";

const HomePage = () => {
  const navigate = useNavigate();

  const [unread, setUnread] = useState(0);

  const me = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem("user") ||
          localStorage.getItem("currentUser") ||
          "null"
      );
    } catch {
      return null;
    }
  }, []);

  const loadUnread = async () => {
    if (!me?.id) return;
    try {
      const res = await fetch(`${API}/api/mails/inbox/${me.id}`);
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      const count = list.filter(
        (m) => String(m.status || "").toUpperCase() !== "READ"
      ).length;
      setUnread(count);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    // if not logged in, go to landing/login
    if (!me) navigate("/login");
    else loadUnread();
    // eslint-disable-next-line
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("user"); // ✅ important for admin guard
    navigate("/");
  };

  const goNotifications = () => {
    navigate("/notifications");
  };

  return (
    <div className="home">
      {/* Background blobs */}
      <div className="bg">
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
        <div className="grid-overlay" />
      </div>

      {/* Top Nav */}
      <header className="nav">
        <div className="brand">
          <div className="brand-logo">SI</div>
          <div className="brand-text">
            <span className="brand-name">Smart Inventory</span>
            <span className="brand-tag">Expiry & AI Risk</span>
          </div>
        </div>

        <nav className="nav-links">
          <a href="#features">Features</a>
          <a href="#modules">Modules</a>
          <a href="#about">About</a>
        </nav>

        <div className="nav-actions">
          {/* ✅ Notifications Button */}
          <button onClick={goNotifications} className="btn btn-ghost noti-btn">
            🔔 Notifications
            {unread > 0 && <span className="noti-badge">{unread}</span>}
          </button>

          <button onClick={handleLogout} className="btn btn-ghost">
            Logout
          </button>
        </div>
      </header>

      {/* Hero */}
      <main className="hero">
        <div className="hero-left">
          <div className="pill">
            <span className="dot" />
            AI-powered expiry risk prediction
          </div>

          <h1 className="hero-title">
            Manage inventory smarter,
            <span className="gradient-text"> reduce expiry losses</span>
          </h1>

          <p className="hero-subtitle">
            A web-based system for small grocery stores to track products, stock,
            expiry dates, and sales — with AI insights to prevent wastage.
          </p>

          <div className="hero-actions">
            <Link to="/dashboard" className="btn btn-primary btn-lg">
              Go to Dashboard
            </Link>

            <Link to="/products" className="btn btn-ghost btn-lg">
              Manage Products
            </Link>

            <Link to="/discounts" className="btn btn-ghost btn-lg btn-glow">
              Discounts & Alerts
              <span className="btn-badge">New</span>
            </Link>
          </div>

          <div className="stats">
            <div className="stat">
              <div className="stat-num">CRUD</div>
              <div className="stat-label">Products, Inventory, Sales</div>
            </div>
            <div className="stat">
              <div className="stat-num">AI</div>
              <div className="stat-label">Expiry risk scoring</div>
            </div>
            <div className="stat">
              <div className="stat-num">Reports</div>
              <div className="stat-label">Charts & alerts</div>
            </div>
          </div>
        </div>

        {/* Right Preview Card */}
        <div className="hero-right">
          <div className="preview">
            <div className="preview-top">
              <div className="dots">
                <span />
                <span />
                <span />
              </div>
              <div className="preview-title">System Overview</div>
            </div>

            <div className="preview-body">
              <div className="mini-card">
                <div className="mini-head">
                  <span className="mini-icon">📦</span>
                  <span>Products</span>
                </div>
                <p>Add, edit, search products easily.</p>
              </div>

              <div className="mini-card">
                <div className="mini-head">
                  <span className="mini-icon">🗂</span>
                  <span>Inventory</span>
                </div>
                <p>Track batches, quantities & expiry dates.</p>
              </div>

              <div className="mini-card">
                <div className="mini-head">
                  <span className="mini-icon">🤖</span>
                  <span>AI Prediction</span>
                </div>
                <p>Highlights items likely to expire soon.</p>
              </div>

              <div className="risk-bar">
                <div className="risk-text">
                  <span>Expiry Risk</span>
                  <span className="risk-pill">Live</span>
                </div>
                <div className="bar">
                  <span className="fill" />
                </div>
                <div className="risk-foot">Tip: Promote high-risk items early.</div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modules */}
      <section id="modules" className="section">
        <div className="section-head">
          <h2>Modules</h2>
          <p>Quick access to core parts of the system.</p>
        </div>

        <div className="cards">
          <Link to="/products" className="card">
            <div className="card-icon">📦</div>
            <h3>Products</h3>
            <p>Manage product details: name, brand, category, price.</p>
            <span className="card-link">Open →</span>
          </Link>

          <Link to="/inventory" className="card">
            <div className="card-icon">🗂</div>
            <h3>Inventory</h3>
            <p>Track stock batches, expiry dates, and reorder alerts.</p>
            <span className="card-link">Open →</span>
          </Link>

          <Link to="/sales" className="card">
            <div className="card-icon">💰</div>
            <h3>Sales</h3>
            <p>Record sales and generate usage patterns for AI.</p>
            <span className="card-link">Open →</span>
          </Link>

          <Link to="/dashboard" className="card">
            <div className="card-icon">📊</div>
            <h3>Dashboard</h3>
            <p>View reports, charts, and AI expiry risk predictions.</p>
            <span className="card-link">Open →</span>
          </Link>

          <Link to="/discounts" className="card card-highlight">
            <div className="card-icon">🏷️</div>
            <h3 className="card-title-row">
              Discounts & Alerts <span className="chip">New</span>
            </h3>
            <p>Create discount offers and view expiry alerts for risky stock.</p>
            <span className="card-link">Open →</span>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="section">
        <div className="section-head">
          <h2>What makes it smart?</h2>
          <p>Designed to reduce wastage and improve decision making.</p>
        </div>

        <div className="features">
          <div className="feature">
            <h4>Expiry Alerts</h4>
            <p>Detect products nearing expiry and take action earlier.</p>
          </div>
          <div className="feature">
            <h4>AI Risk Score</h4>
            <p>Predict items likely to expire based on stock + sales history.</p>
          </div>
          <div className="feature">
            <h4>Simple Workflow</h4>
            <p>Fast CRUD operations built for small shop owners.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="about" className="footer">
        <div className="footer-inner">
          <div>
            <div className="footer-title">Smart Inventory System</div>
            <div className="footer-text">
              React Frontend • Spring Boot Backend • MySQL • Python AI
            </div>
          </div>
          <div className="footer-copy">© 2026 Smart Inventory System</div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
