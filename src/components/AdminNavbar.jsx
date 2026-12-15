import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  LayoutDashboard,
  Package,
  ShoppingBag,
  History,
  LogOut,
} from "lucide-react";

function AdminNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem("vedawell-admin-token");
    navigate("/admin-login");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="admin-navbar">

      <Link to="/admin" className="admin-navbar-logo">
        <img src="/vedawell-logo.jpeg" alt="Vedawell Ayurveda" />
        <span>Admin Panel</span>
      </Link>

      <button
        className="admin-menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle admin menu"
      >
        {menuOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      <nav className={`admin-menu ${menuOpen ? "active" : ""}`}>

        <a href="/admin#dashboard" onClick={closeMenu}>
          <LayoutDashboard size={19} />
          Dashboard
        </a>

        <a href="/admin#product-management" onClick={closeMenu}>
          <Package size={19} />
          Products
        </a>

        <a href="/admin#recent-orders" onClick={closeMenu}>
          <ShoppingBag size={19} />
          Orders
        </a>

        <a href="/admin#order-history" onClick={closeMenu}>
          <History size={19} />
          Order History
        </a>

        <button onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>

      </nav>

    </header>
  );
}

export default AdminNavbar;