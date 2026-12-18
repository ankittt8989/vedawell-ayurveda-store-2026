import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

import {
  Search,
  ShoppingBag,
  SlidersHorizontal,
  ArrowRight,
  Leaf,
  Heart,
} from "lucide-react";

import "../App.css";

function Shop() {
  const BACKEND = "https://vedawell-api.onrender.com";

  const navigate = useNavigate();
  const { addToCart, cartCount } = useCart();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("/uploads/")) {
      return BACKEND + image;
    }

    return image;
  };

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

  const categories = [
    "All",
    "Capsules",
    "Powders",
    "Oils",
  ];

  let filteredProducts = products.filter((product) => {
    const productName = (product.name || "").toLowerCase();
    const productCategory = (product.category || "").toLowerCase();

    const matchesSearch =
      productName.includes(search.toLowerCase());

    const matchesCategory =
      category === "All" ||
      productCategory === category.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  if (sort === "name") {
    filteredProducts.sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  if (sort === "low") {
    filteredProducts.sort(
      (a, b) => Number(a.price) - Number(b.price)
    );
  }

  if (sort === "high") {
    filteredProducts.sort(
      (a, b) => Number(b.price) - Number(a.price)
    );
  }

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });
  };

  const getMRP = (product) => {
    return Number(
      product.mrp || product.originalPrice || product.price || 0
    );
  };

  const getDiscount = (product) => {
    const price = Number(product.price || 0);
    const mrp = getMRP(product);

    if (!mrp || mrp <= price) return 0;

    return Math.round(((mrp - price) / mrp) * 100);
  };

  return (
    <div className="vw-shop-page">

      {/* SHOP HEADER */}

      <section className="vw-shop-hero">

        <span className="vw-shop-eyebrow">
          <Leaf size={15} />
          DISCOVER OUR COLLECTION
        </span>

        <h1>
          Explore Our <span>Products</span>
        </h1>

        <p>
          Find your favourite products from Vedawell Ayurveda.
          Pure herbs, inspired by nature.
        </p>

        <div className="vw-shop-decoration">
          <Leaf size={32} />
        </div>

      </section>


      {/* SHOP TOOLBAR */}

      <section className="vw-shop-container">

        <div className="vw-shop-topbar">

          <div className="vw-shop-search">

            <Search size={21} />

            <input
              type="text"
              placeholder="Search Ayurvedic products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

          <div className="vw-shop-sort">

            <SlidersHorizontal size={19} />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="default">Default Sorting</option>
              <option value="name">Name: A to Z</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>

          </div>

        </div>


        {/* CATEGORY FILTERS */}

        <div className="vw-shop-categories">

          {categories.map((item) => (

            <button
              key={item}
              className={
                category === item ? "active" : ""
              }
              onClick={() => setCategory(item)}
            >

              {item === "All" && <Leaf size={18} />}
              {item === "Capsules" && <span>◈</span>}
              {item === "Powders" && <span>♧</span>}
              {item === "Oils" && <span>♢</span>}

              {item}

            </button>

          ))}

        </div>


        {/* PRODUCT COUNT */}

        <div className="vw-shop-results">

          <p>
            Showing <strong>{filteredProducts.length}</strong> products
          </p>

          <span>
            <Leaf size={17} />
            Premium Ayurvedic Collection
          </span>

        </div>


        {/* LOADING */}

        {loading ? (

          <div className="vw-shop-message">
            <h3>Loading Products...</h3>
            <p>Please wait while we prepare our collection.</p>
          </div>

        ) : error ? (

          <div className="vw-shop-message">

            <h3>Unable to Load Products</h3>
            <p>{error}</p>

            <button onClick={fetchProducts}>
              Try Again
            </button>

          </div>

        ) : (

          <div className="vw-shop-grid">

            {filteredProducts.length > 0 ? (

              filteredProducts.map((product) => (

                <div
                  className="vw-product-card"
                  key={product.id || product._id}
                  onClick={() =>
                    navigate(`/product/${product.id || product._id}`)
                  }
                >

                  {/* IMAGE */}

                  <div className="vw-product-image">

                    <span className="vw-product-badge">
                      <Leaf size={12} />
                      VEDAWELL
                    </span>

                    <button
                      className="vw-product-wishlist"
                      type="button"
                      aria-label="Wishlist"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Heart size={19} />
                    </button>

                    <img
                      src={getImageUrl(product.image)}
                      alt={product.name}
                      loading="lazy"
                    />

                  </div>


                  {/* PRODUCT DETAILS */}

                  <div className="vw-product-info">

                    <span className="vw-product-category">
                      {product.category}
                    </span>

                    <h3>{product.name}</h3>

                    <p className="vw-product-description">
                      {product.description ||
                        "Discover natural wellness with Vedawell Ayurveda."}
                    </p>


                    {/* PRICE */}

                    <div className="vw-product-pricing">

                      <strong>
                        {formatPrice(product.price)}
                      </strong>

                      {getMRP(product) > Number(product.price) && (
                        <>
                          <del>
                            {formatPrice(getMRP(product))}
                          </del>

                          <span className="vw-product-discount">
                            {getDiscount(product)}% OFF
                          </span>
                        </>
                      )}

                    </div>


                    {/* ADD TO CART */}

                    <button
                      className="vw-add-cart"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                    >

                      <ShoppingBag size={18} />
                      Add to Cart
                      <ArrowRight size={17} />

                    </button>

                  </div>

                </div>

              ))

            ) : (

              <div className="vw-shop-message">

                <h3>No Products Found</h3>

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