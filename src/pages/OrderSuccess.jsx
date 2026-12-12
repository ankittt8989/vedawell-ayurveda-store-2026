import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  CheckCircle,
  Package,
  ShoppingBag,
  MapPin,
  CreditCard,
  MessageCircle,
} from "lucide-react";

function OrderSuccess() {
  const location = useLocation();

  const order =
    location.state?.order ||
    JSON.parse(localStorage.getItem("vedawell-last-order") || "null");

  // Replace this with your Vedawell business WhatsApp number.
  // Country code included, without + or spaces.
  const WHATSAPP_NUMBER = "916200377656";

  if (!order) {
    return (
      <div className="order-success">
        <div className="success-card">
          <h2>No order details found.</h2>
          <Link to="/shop" className="success-home-btn">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // Supports both backend order format and older nested customer format.
  const customer = order.customer || {
    name: order.customerName,
    phone: order.phone,
    address: order.address,
    city: order.city,
    pincode: order.pincode,
  };

  const totalProducts = (order.items || []).reduce(
    (total, item) => total + Number(item.quantity || 1),
    0
  );

  const whatsappMessage = `
Hello Vedawell Ayurveda!

I have placed an order on your website.

Order ID: ${order.id}
Name: ${customer.name || "N/A"}
Phone: ${customer.phone || "N/A"}

Products:
${(order.items || [])
  .map(
    (item) =>
      `• ${item.name} x ${item.quantity || 1}`
  )
  .join("\n")}

Total Amount: ₹${order.totalAmount || order.total || 0}
Payment Method: ${order.paymentMethod === "COD" ? "Cash on Delivery" : "Online Payment"}

Delivery Address:
${customer.address || "N/A"}, ${customer.city || "N/A"}
PIN: ${customer.pincode || "N/A"}

Please confirm my order.

Thank you!
  `;

  const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  return (
    <div className="order-success">
      <div className="success-card">
        <CheckCircle size={75} className="success-icon" />

        <span>VEDAWELL AYURVEDA</span>

        <h1>
          {order.paymentMethod === "COD"
            ? "Order Placed Successfully!"
            : "Order Created Successfully!"}
        </h1>

        <p>Thank you for choosing Vedawell Ayurveda.</p>

        <div className="order-id-box">
          <small>YOUR ORDER ID</small>
          <h2>{order.id}</h2>
        </div>

        <div className="success-details">
          <div>
            <Package size={21} />
            <span>Total Products</span>
            <strong>{totalProducts}</strong>
          </div>

          <div>
            <CreditCard size={21} />
            <span>Payment Method</span>
            <strong>
              {order.paymentMethod === "COD"
                ? "Cash on Delivery"
                : "Online Payment"}
            </strong>
          </div>

          <div>
            <CheckCircle size={21} />
            <span>Payment Status</span>
            <strong>
              {order.paymentStatus ||
                (order.paymentMethod === "COD" ? "Pay on Delivery" : "Pending")}
            </strong>
          </div>

          <div>
            <MapPin size={21} />
            <span>Delivery City</span>
            <strong>{customer.city || "N/A"}</strong>
          </div>
        </div>

        <div className="success-customer">
          <h3>Delivery Details</h3>
          <p><strong>Name:</strong> {customer.name || "N/A"}</p>
          <p><strong>Phone:</strong> {customer.phone || "N/A"}</p>
          <p><strong>Address:</strong> {customer.address || "N/A"}</p>
          <p><strong>PIN Code:</strong> {customer.pincode || "N/A"}</p>
        </div>

        <p className="success-message">
          {order.paymentMethod === "COD"
            ? "Your order has been recorded. Payment will be collected on delivery."
            : "Your order has been recorded, but online payment is still pending. No money has been charged."}
        </p>

        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="success-home-btn"
          style={{
            backgroundColor: "#25D366",
            color: "#ffffff",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            marginBottom: "15px",
          }}
        >
          <MessageCircle size={20} />
          Confirm Order on WhatsApp
        </a>

        <Link to="/shop" className="success-home-btn">
          <ShoppingBag
            size={18}
            style={{ marginRight: "8px", verticalAlign: "middle" }}
          />
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default OrderSuccess;