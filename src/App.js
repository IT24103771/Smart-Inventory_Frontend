import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

import IndexPage from "./pages/IndexPage";
import HomePage from "./pages/HomePage";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Products from "./pages/Products";
import DiscountsPage from "./pages/DiscountsPage";
import InventoryPage from "./pages/InventoryPage";
import SalesPage from "./pages/SalesPage";
import NotificationsPage from "./pages/NotificationsPage";


// ✅ Admin Panel (create this component/file)
import AdminPanel from "./pages/AdminPanel";

// ✅ Simple guard (no JWT, uses localStorage user.role)
const AdminRoute = ({ children }) => {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  if (!user) return <Navigate to="/login" replace />;

  const role = String(user.role || "").toUpperCase();
  const ok = role === "OWNER" || role === "ADMIN";

  return ok ? children : <Navigate to="/home" replace />;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* ✅ Landing page */}
        <Route path="/" element={<IndexPage />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Main system */}
        <Route path="/home" element={<HomePage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/products" element={<Products />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/discounts" element={<DiscountsPage />} />
        <Route path="/sales" element={<SalesPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />

        {/* ✅ Admin Panel */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPanel />
            </AdminRoute>
          }
        />

        {/* ✅ optional: redirect unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
