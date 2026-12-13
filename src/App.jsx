import React from "react";
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import "./App.css";
import Shop from "./pages/Shop";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import { CartProvider } from "./context/CartContext";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProductDetails from "./pages/ProductDetails";
import LegalPages from "./pages/LegalPages";
import Footer from "./components/Footer";
function Placeholder({ title }) {
  return (
    <div style={{
      minHeight: "60vh",
      display: "grid",
      placeItems: "center",
      textAlign: "center"
    }}>
      <div>
        <h1>{title}</h1>
        <p>Welcome to Vedawell Ayurveda.</p>
        <p>This page is under development.</p>
      </div>
    </div>
  );
}
function ProtectedAdmin() {
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const verifyAdmin = async () => {
      const token = sessionStorage.getItem("vedawell-admin-token");

      if (!token) {
        navigate("/admin-login");
        return;
      }

      try {
        const response = await fetch(
          "http://https://vedawell-api.onrender.com/api/admin/dashboard",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          sessionStorage.removeItem("vedawell-admin-token");
          navigate("/admin-login");
          return;
        }

        setAuthorized(true);
      } catch {
        navigate("/admin-login");
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, [navigate]);

  if (loading) return <p>Checking admin access...</p>;

  return authorized ? <Admin /> : null;
}
function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/admin-login" element={<AdminLogin />} />
<Route path="/admin" element={<ProtectedAdmin />} />
<Route path="/privacy-policy" element={<LegalPages />} />
<Route path="/terms-conditions" element={<LegalPages />} />
<Route path="/refund-policy" element={<LegalPages />} />
<Route path="/shipping-policy" element={<LegalPages />} />
          <Route path="/wishlist" element={<Placeholder title="My Wishlist" />} />
          <Route path="/login" element={<Placeholder title="Customer Login" />} />
         
        </Routes>
        <Footer />
      </BrowserRouter>
    </CartProvider>
  );
}
export default App;
