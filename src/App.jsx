import React, { useEffect, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import AdminNavbar from "./components/AdminNavbar";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import ProductDetails from "./pages/ProductDetails";
import LegalPages from "./pages/LegalPages";

import Footer from "./components/Footer";
import { CartProvider } from "./context/CartContext";

import "./App.css";

// ===============================
// PLACEHOLDER
// ===============================

function Placeholder({ title }) {
  return (
    <div
      style={{
        minHeight: "60vh",
        display: "grid",
        placeItems: "center",
        textAlign: "center",
      }}
    >
      <div>
        <h1>{title}</h1>
        <p>Welcome to Vedawell Ayurveda.</p>
        <p>This page is under development.</p>
      </div>
    </div>
  );
}

// ===============================
// PROTECTED ADMIN
// ===============================

function ProtectedAdmin() {
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const verifyAdmin = async () => {
      const token = sessionStorage.getItem(
        "vedawell-admin-token"
      );

      if (!token) {
        navigate("/admin-login", { replace: true });
        return;
      }

      try {
        const response = await fetch(
          "https://vedawell-api.onrender.com/api/admin/dashboard",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          sessionStorage.removeItem("vedawell-admin-token");

          navigate("/admin-login", { replace: true });
          return;
        }

        setAuthorized(true);

      } catch (error) {
        navigate("/admin-login", { replace: true });

      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();

  }, [navigate]);

  if (loading) {
    return <p>Checking admin access...</p>;
  }

  return authorized ? <Admin /> : null;
}

// ===============================
// APP LAYOUT
// ===============================

function AppLayout() {
  const location = useLocation();

  const isAdmin = location.pathname === "/admin";
  const isAdminLogin = location.pathname === "/admin-login";

  return (
    <>
      {/* CUSTOMER NAVBAR */}

      {!isAdmin && !isAdminLogin && <Navbar />}

      {/* ADMIN NAVBAR */}

      {isAdmin && <AdminNavbar />}

      <Routes>

        {/* CUSTOMER ROUTES */}

        <Route path="/" element={<Home />} />

        <Route path="/shop" element={<Shop />} />

        <Route
          path="/product/:id"
          element={<ProductDetails />}
        />

        <Route path="/about" element={<About />} />

        <Route path="/contact" element={<Contact />} />

        <Route path="/cart" element={<Cart />} />

        <Route path="/checkout" element={<Checkout />} />

        <Route
          path="/order-success"
          element={<OrderSuccess />}
        />

        {/* ADMIN ROUTES */}

        <Route
          path="/admin-login"
          element={<AdminLogin />}
        />

        <Route
          path="/admin"
          element={<ProtectedAdmin />}
        />

        {/* LEGAL ROUTES */}

        <Route
          path="/privacy-policy"
          element={<LegalPages />}
        />

        <Route
          path="/terms-conditions"
          element={<LegalPages />}
        />

        <Route
          path="/refund-policy"
          element={<LegalPages />}
        />

        <Route
          path="/shipping-policy"
          element={<LegalPages />}
        />

        {/* OTHER ROUTES */}

        <Route
          path="/wishlist"
          element={<Placeholder title="My Wishlist" />}
        />

        <Route
          path="/login"
          element={<Placeholder title="Customer Login" />}
        />

      </Routes>

      {/* CUSTOMER FOOTER ONLY */}

      {!isAdmin && !isAdminLogin && <Footer />}

    </>
  );
}

// ===============================
// MAIN APP
// ===============================

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;