import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

import {
  Search,
  ShoppingBag,
  SlidersHorizontal,
} from "lucide-react";

function Shop() {
  const BACKEND = "http://https://vedawell-api.onrender.com";

  const navigate = useNavigate();
  const { addToCart, cartCount } = useCart();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Product image URL
  const getImageUrl = (image) => {
    if (image?.startsWith("/uploads/")) {
      return BACKEND + image;
    }
    return image;
  };

  // Fetch products from backend
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${BACKEND}/api/products`);

      if (!response.ok) {
        throw new Error("Unable to load products.");
      }

      const data = await response.json();
      setProducts(data);

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Product categories
  const categories = [
    "All",
    "Capsules",
    "Powders",
    "Oils",
  ];

  // Search and category filtering
  let filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  // Sorting
  if (sort === "name") {
    filteredProducts = [...filteredProducts].sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  // Format price
  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });
  };

  return (
    <div className="shop-page">

      {/* Shop Hero */}
      <section className="shop-hero">
        <span>VEDAWELL AYURVEDA</span>

        <h1>Our Natural Collection</h1>

        <p>
          Explore our collection of Ayurvedic wellness products.
        </p>

        <div className="shop-breadcrumb">
          Home / Shop
        </div>
      </section>

      {/* Shop Content */}
      <section className="shop-container">

        {/* Shop Heading */}
        <div className="shop-heading">
          <div>
            <span>DISCOVER OUR COLLECTION</span>

            <h2>Shop All Products</h2>

            <p>
              Find your favourite products from Vedawell Ayurveda.
            </p>
          </div>

          <div className="cart-counter">
            <ShoppingBag size={19} />
            Cart: {cartCount}
          </div>
        </div>

        {/* Search and Sorting */}
        <div className="shop-toolbar">

          <div className="shop-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="shop-sort">
            <SlidersHorizontal size={18} />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="default">Default Sorting</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>

        </div>

        {/* Categories */}
        <div className="shop-categories">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Product Results */}
        <div className="shop-results">
          <p>Showing {filteredProducts.length} products</p>
        </div>

        {/* Loading State */}
        {loading ? (

          <div className="no-products">
            <h3>Loading Products...</h3>
            <p>Please wait while we load our collection.</p>
          </div>

        ) : error ? (

          /* Error State */
          <div className="no-products">
            <h3>Unable to Load Products</h3>
            <p>{error}</p>

            <button onClick={fetchProducts}>
              Try Again
            </button>
          </div>

        ) : (

          /* Product Grid */
          <div className="shop-product-grid">

            {filteredProducts.length > 0 ? (

              filteredProducts.map((product) => (

                <div
                  className="shop-product-card"
                  key={product.id}
                  onClick={() =>
                    navigate(`/product/${product.id}`)
                  }
                  style={{ cursor: "pointer" }}
                >

                  {/* Product Image */}
                  <div className="shop-product-image">

                    <span className="product-badge">
                      VEDAWELL
                    </span>

                    <div className="product-placeholder">
                      <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        className="product-real-image"
                      />
                    </div>

                  </div>

                  {/* Product Information */}
                  <div className="shop-product-info">

                    <span className="product-category">
                      {product.category}
                    </span>

                    <h3>{product.name}</h3>

                    <p className="product-price">
                      {formatPrice(product.price)}
                    </p>

                    {/* Single Add to Cart Button */}
                    <button
                      type="button"
                      className="add-cart-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                    >
                      <ShoppingBag size={17} />
                      Add to Cart
                    </button>

                  </div>

                </div>

              ))

            ) : (

              /* No Products Found */
              <div className="no-products">
                <h3>No products found</h3>

                <p>
                  Try another search or category.
                </p>

                <button
                  onClick={() => {
                    setSearch("");
                    setCategory("All");
                  }}
                >
                  Clear Filters
                </button>
              </div>

            )}

          </div>

        )}

      </section>

    </div>
  );
}

export default Shop;