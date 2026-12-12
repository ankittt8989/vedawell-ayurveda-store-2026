import React from "react";
import {
  ShoppingBag,
  ArrowRight,
  Plus,
  Minus,
  Trash2
} from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Cart() {

  const {
    cartItems,
    removeFromCart,
    updateQuantity
  } = useCart();

  return (
    <div className="cart-page">

      <section className="cart-hero">
        <span>VEDAWELL AYURVEDA</span>
        <h1>Your Shopping Cart</h1>
        <p>Review your selected products.</p>
      </section>

      <section className="cart-container">

        {cartItems.length === 0 ? (

          <div className="empty-cart">

            <ShoppingBag size={65} />

            <h2>Your cart is waiting</h2>

            <p>
              You haven't added any products to your cart yet.
              Explore our Ayurvedic collection.
            </p>

            <Link to="/shop">
              Continue Shopping <ArrowRight size={17} />
            </Link>

          </div>

        ) : (

          <div className="cart-content">

            <div className="cart-items">

              {cartItems.map((item) => (

                <div className="cart-item" key={item.id}>

                  <div className="cart-item-image">
                   <img src={item.image} alt={item.name} />
                  </div>

                  <div className="cart-item-details">

                    <span>{item.category}</span>

                    <h3>{item.name}</h3>

                    <p>Price coming soon</p>

                    <div className="quantity-control">

                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={15} />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                      >
                        <Plus size={15} />
                      </button>

                    </div>

                  </div>

                  <button
                    className="remove-cart-item"
                    onClick={() => removeFromCart(item.id)}
                    title="Remove product"
                  >
                    <Trash2 size={19} />
                  </button>

                </div>

              ))}

            </div>

            <div className="cart-summary">

              <h2>Cart Summary</h2>

              <p>
                Total Items:
                <strong>
                  {cartItems.reduce(
                    (total, item) => total + item.quantity, 0
                  )}
                </strong>
              </p>

              <p className="price-note">
                Product prices will be updated soon.
              </p>

              <Link to="/shop">
                Continue Shopping <ArrowRight size={17} />
              </Link>
<Link to="/checkout" className="proceed-checkout-btn">
  Proceed to Checkout <ArrowRight size={17} />
</Link>
            </div>

          </div>

        )}

      </section>

    </div>
  );
}

export default Cart;