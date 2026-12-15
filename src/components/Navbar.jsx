import React from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Heart, User } from "lucide-react";
import { useCart } from "../context/CartContext";

function Navbar() {
  const { cartCount } = useCart();

  return (
    <>
      <div className="announcement">
        Pure Herbs | Better Health | Naturally
      </div>

      <header className="navbar">

        <Link to="/" className="logo">
          <img
            src="/vedawell-logo.jpeg"
            alt="Vedawell Ayurveda"
          />
        </Link>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
        </nav>

        <div className="nav-icons">

          <Link to="/wishlist">
            <Heart size={19} />
          </Link>

          <Link to="/login">
            <User size={19} />
          </Link>

          <Link to="/cart" className="nav-cart">
            <ShoppingBag size={19} />
            <span>Cart ({cartCount})</span>
          </Link>

        </div>
      </header>
    </>
  );
}

export default Navbar;