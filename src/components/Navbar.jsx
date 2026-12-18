import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ShoppingBag,
  Search,
  Heart,
  User,
  Leaf,
  Headset
} from "lucide-react";
import { useCart } from "../context/CartContext";

function Navbar() {
  const { cartCount } = useCart();
  const location = useLocation();

  const isActive = (path) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname === path;
  };

  return (
    <div className="vw-navbar-wrapper">

      {/* Top Announcement Bar */}
      <div className="vw-topbar">

        <div className="vw-top-left">
          <Leaf size={17} />
          <span>Pure Herbs</span>
          <span className="top-divider">|</span>
          <span>Better Health</span>
          <span className="top-divider">|</span>
          <span>Naturally</span>
        </div>

        <div className="vw-top-right">
          <span>Welcome to Vedawell Ayurveda</span>
          <span className="top-divider">|</span>
          <Headset size={17} />
          <span>Customer Care</span>
        </div>

      </div>

      {/* Main Navigation */}
      <header className="vw-main-navbar">

        {/* Logo */}
        <Link to="/" className="vw-nav-logo">
          <img
            src="/vedawell-logo-transparent.png"
            alt="Vedawell Ayurveda"
          />
        </Link>

        {/* Navigation Links */}
        <nav className="vw-nav-links">

          <Link
            to="/"
            className={isActive("/") ? "active" : ""}
          >
            Home
          </Link>

          <Link
            to="/shop"
            className={isActive("/shop") ? "active" : ""}
          >
            Shop
          </Link>

          <Link
            to="/about#philosophy"
            className={
              location.pathname === "/about" &&
              location.hash === "#philosophy"
                ? "active"
                : ""
            }
          >
            Our Philosophy
          </Link>

          <Link
            to="/about"
            className={
              location.pathname === "/about" &&
              !location.hash
                ? "active"
                : ""
            }
          >
            About Us
          </Link>

          <Link
            to="/contact"
            className={isActive("/contact") ? "active" : ""}
          >
            Contact Us
          </Link>

        </nav>

        {/* Right Side Icons */}
        <div className="vw-nav-actions">

          <Link to="/shop" className="vw-icon-btn" aria-label="Search">
            <Search size={21} />
          </Link>

          <Link to="/wishlist" className="vw-icon-btn" aria-label="Wishlist">
            <Heart size={21} />
          </Link>

          <Link to="/login" className="vw-icon-btn" aria-label="Account">
            <User size={21} />
          </Link>

          <Link to="/cart" className="vw-cart-btn">
            <ShoppingBag size={19} />
            <span>Cart ({cartCount})</span>
          </Link>

        </div>

      </header>
    </div>
  );
}

export default Navbar;