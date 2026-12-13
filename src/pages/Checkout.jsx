import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";

const API = "http://https://vedawell-api.onrender.com/api";

function Checkout() {
  const { cartItems, clearCart } = useCart();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    pincode: "",
  });

  const handleChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value,
    });
  };

  // Calculate Cart Total
  const cartTotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  // Place Order
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    if (paymentMethod !== "COD") {
      alert(
        "Online payment integration is currently pending. Please select Cash on Delivery."
      );
      return;
    }

    if (!/^[6-9][0-9]{9}$/.test(customer.phone)) {
      alert("Please enter a valid 10 digit mobile number.");
      return;
    }

    if (!/^[0-9]{6}$/.test(customer.pincode)) {
      alert("Please enter a valid 6 digit PIN code.");
      return;
    }

    try {
      setLoading(true);

      // Prepare Order Data For Backend
      const orderData = {
        customerName: customer.name.trim(),
        phone: customer.phone.trim(),
        email: customer.email.trim(),
        address: customer.address.trim(),
        city: customer.city.trim(),
        pincode: customer.pincode.trim(),
        paymentMethod: "COD",

        items: cartItems.map((item) => ({
          productId: item.id,
          name: item.name,
          quantity: Number(item.quantity || 1),
        })),
      };

      // Send Order To Backend
      const response = await fetch(`${API}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Order place nahi ho paya. Please try again."
        );
      }

      if (!data.success || !data.order) {
        throw new Error("Backend se valid order confirmation nahi mila.");
      }

      // Save Last Order For Order Success Page
      localStorage.setItem(
        "vedawell-last-order",
        JSON.stringify(data.order)
      );

      // Clear Cart Only After Successful Order
      clearCart();

      alert("Your order has been placed successfully!");

      // Navigate To Success Page
      navigate("/order-success", {
        state: {
          order: data.order,
        },
      });

    } catch (error) {
      console.error("Order Error:", error);
      alert(error.message || "Something went wrong while placing your order.");
    } finally {
      setLoading(false);
    }
  };

  // Empty Cart
  if (cartItems.length === 0) {
    return (
      <div className="checkout-empty">
        <ShoppingBag size={55} />
        <h2>Your cart is empty</h2>
        <Link to="/shop">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">

      {/* Checkout Header */}
      <section className="checkout-hero">
        <span>VEDAWELL AYURVEDA</span>
        <h1>Checkout</h1>
        <p>Complete your details to continue.</p>
      </section>

      <div className="checkout-container">

        {/* Customer Information Form */}
        <form className="checkout-form" onSubmit={handleSubmit}>

          <h2>Delivery Information</h2>

          <label>Full Name</label>
          <input
            name="name"
            value={customer.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />

          <label>Mobile Number</label>
          <input
            name="phone"
            type="tel"
            value={customer.phone}
            onChange={handleChange}
            placeholder="10 digit mobile number"
            pattern="[6-9][0-9]{9}"
            maxLength="10"
            required
          />

          <label>Email Address</label>
          <input
            name="email"
            type="email"
            value={customer.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Full Address</label>
          <textarea
            name="address"
            value={customer.address}
            onChange={handleChange}
            placeholder="House number, street, area"
            required
          />

          <div className="checkout-row">

            <div>
              <label>City</label>
              <input
                name="city"
                value={customer.city}
                onChange={handleChange}
                placeholder="City"
                required
              />
            </div>

            <div>
              <label>PIN Code</label>
              <input
                name="pincode"
                value={customer.pincode}
                onChange={handleChange}
                placeholder="6 digit PIN"
                pattern="[0-9]{6}"
                maxLength="6"
                required
              />
            </div>

          </div>

          {/* Payment Method */}
          <div className="payment-method">

            <h2>Payment Method</h2>

            <label className="payment-option">

              <input
                type="radio"
                name="payment"
                value="COD"
                checked={paymentMethod === "COD"}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />

              <div>
                <strong>Cash on Delivery</strong>
                <p>Pay when your order arrives.</p>
              </div>

            </label>

            <label className="payment-option">

              <input
                type="radio"
                name="payment"
                value="Online"
                checked={paymentMethod === "Online"}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />

              <div>
                <strong>Online Payment</strong>
                <p>UPI, Google Pay, PhonePe and more.</p>
              </div>

            </label>

            {paymentMethod === "Online" && (
              <p className="checkout-note">
                Online payment gateway integration is pending.
                Please select Cash on Delivery to place your order.
              </p>
            )}

          </div>

          {/* Place Order Button */}
          <button
            type="submit"
            className="place-order-btn"
            disabled={loading}
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>

        </form>

        {/* Order Summary */}
        <div className="checkout-summary">

          <h2>Order Summary</h2>

          {cartItems.map((item) => (

            <div className="checkout-product" key={item.id}>

              <img
                src={item.image}
                alt={item.name}
              />

              <div>
                <h4>{item.name}</h4>
                <p>Quantity: {item.quantity}</p>
                <p>
                  ₹{(
                    Number(item.price || 0) *
                    Number(item.quantity || 1)
                  ).toLocaleString("en-IN")}
                </p>
              </div>

            </div>

          ))}

          <div className="checkout-total">
            <h3>
              Total: ₹{cartTotal.toLocaleString("en-IN")}
            </h3>
          </div>

          <p className="checkout-note">
            Payment method: Cash on Delivery
          </p>

        </div>

      </div>

    </div>
  );
}

export default Checkout;