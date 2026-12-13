import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../App.css";

const API = "http://https://vedawell-api.onrender.com/api";
const BACKEND = "http://https://vedawell-api.onrender.com";

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();

  // Image URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("/uploads/")) {
      return BACKEND + image;
    }

    return image;
  };

  // Fetch Products from Backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API}/products`);

        if (!response.ok) {
          throw new Error("Products load nahi ho paaye.");
        }

        const data = await response.json();

        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="website">

      {/* Hero Section */}

      <section className="hero" id="home">

        <div className="hero-content">

          <span className="tagline">
            ✦ THE WISDOM OF AYURVEDA
          </span>

          <h1>
            Nature's Goodness,
            <br />
            <span>Better Living.</span>
          </h1>

          <p>
            Discover Vedawell Ayurveda. Explore our collection
            of thoughtfully presented herbal wellness products.
          </p>

          <a href="#shop" className="shop-btn">
            Explore Collection →
          </a>

          <div className="hero-features">
            <span>🌿 Nature Inspired</span>
            <span>✦ Ayurvedic Heritage</span>
          </div>

        </div>

        <div className="hero-image">

          <div className="hero-circle">
            <span>🌿</span>
            <h2>VEDAWELL</h2>
            <p>AYURVEDA</p>
            <small>PURE HERBS • BETTER HEALTH</small>
          </div>

        </div>

      </section>

      {/* Trust Section */}

      <section className="features">

        <div>
          <span>🌱</span>
          <h3>Inspired by Nature</h3>
          <p>Rooted in Ayurvedic heritage</p>
        </div>

        <div>
          <span>🍃</span>
          <h3>Our Collection</h3>
          <p>Explore our wellness products</p>
        </div>

        <div>
          <span>♡</span>
          <h3>Customer Care</h3>
          <p>Here to support your experience</p>
        </div>

      </section>

      {/* Welcome Section */}

      <section className="welcome-section">

        <div className="welcome-content">

          <span>WELCOME TO VEDAWELL AYURVEDA</span>

          <h2>
            Nature's Goodness,
            <br />
            <span>Inspired by Ayurveda.</span>
          </h2>

          <p>
            Welcome to Vedawell Ayurveda, your destination
            for thoughtfully presented Ayurvedic wellness
            products. We bring together the wisdom of
            traditional Ayurveda and our passion for
            natural wellness.
          </p>

          <p>
            Explore our collection and discover Vedawell —
            Pure Herbs | Better Health | Naturally.
          </p>

          <a href="#shop">Explore Our Collection →</a>

        </div>

        <div className="welcome-image">

          <img
            src="/welcome-herbs.png"
            alt="Vedawell Ayurveda Herbal Ingredients"
          />

        </div>

      </section>

      {/* Products Section */}

      <section className="products" id="shop">

        <div className="section-heading">

          <span>OUR COLLECTION</span>

          <h2>Explore Our Products</h2>

          <p>Discover the Vedawell Ayurveda collection.</p>

        </div>

        {loading ? (

          <p>Loading products...</p>

        ) : error ? (

          <p>{error}</p>

        ) : products.length === 0 ? (

          <p>No products available currently.</p>

        ) : (

          <div className="product-grid">

            {products.map((product) => (

              <div className="product-card" key={product.id}>

                <div className="product-image">

                  <img
                    src={getImageUrl(product.image)}
                    alt={product.name}
                    className="home-product-image"
                  />

                  <small>{product.category}</small>

                </div>

                <div className="product-info">

                  <span>{product.type}</span>

                  <h3>{product.name}</h3>

                  <button
                    onClick={() => {
                      addToCart(product);
                      alert(`${product.name} added to cart!`);
                    }}
                  >
                    Add to Cart +
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

        <div style={{ textAlign: "center", marginTop: "35px" }}>

          <Link to="/shop" className="shop-btn">
            View All Products →
          </Link>

        </div>

      </section>

      {/* About Section */}

      <section className="about" id="about">

        <div className="about-content">

          <span>OUR PHILOSOPHY</span>

          <h2>
            Rooted in Nature.
            <br />
            Inspired by Ayurveda.
          </h2>

          <p>
            Vedawell Ayurveda brings together a collection
            inspired by traditional Ayurvedic heritage.
            Explore our products and discover our approach
            to natural wellness.
          </p>

          <a href="#shop">Explore Products →</a>

        </div>

      </section>

      {/* Footer is managed globally through App.jsx */}

    </div>
  );
}

export default Home;