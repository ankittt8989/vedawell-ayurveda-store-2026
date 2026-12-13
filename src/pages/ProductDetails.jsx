import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import {
  ShoppingBag,
  CheckCircle,
  Truck,
  Star,
} from "lucide-react";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState("");

  const [reviews, setReviews] = useState([]);
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");

  // LOAD PRODUCT
  useEffect(() => {
    setLoading(true);

    fetch("http://https://vedawell-api.onrender.com/api/products")
      .then((response) => {
        if (!response.ok) throw new Error("Product loading failed");
        return response.json();
      })
      .then((data) => {
        const selected = data.find(
          (item) => String(item.id) === id
        );

        setProduct(selected || null);
        setSelectedImage(selected?.image || "");
        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setLoading(false);
      });
  }, [id]);

  // LOAD APPROVED REVIEWS
  useEffect(() => {
    fetch(`http://https://vedawell-api.onrender.com/api/reviews/${id}`)
      .then((response) => response.json())
      .then((data) => setReviews(data))
      .catch((error) =>
        console.error("Review loading error:", error)
      );
  }, [id]);

  // IMAGE URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("/uploads/")) {
      return `http://https://vedawell-api.onrender.com${image}`;
    }

    return image;
  };

  // SUBMIT REVIEW
  const submitReview = async (e) => {
    e.preventDefault();
    setReviewMessage("");

    try {
      const response = await fetch(
        "http://https://vedawell-api.onrender.com/api/reviews",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productId: id,
            customerName: reviewName,
            rating: reviewRating,
            comment: reviewComment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setReviewMessage(
          data.message || "Review submission failed."
        );
        return;
      }

      setReviewMessage(
        "Thank you! Your review is submitted for approval."
      );

      setReviewName("");
      setReviewRating(5);
      setReviewComment("");

    } catch (error) {
      setReviewMessage("Server error. Please try again.");
    }
  };

  if (loading) {
    return <h2>Loading product...</h2>;
  }

  if (!product) {
    return <h2>Product not found!</h2>;
  }

  // PRODUCT IMAGE GALLERY
  const productImages =
    String(product.id) === "1"
      ? [
          product.image,
          "/diabawell_image_2_ingredients.png",
          "/diabawell_image_3_benefits.png",
          "/diabawell_image_4_how_to_use.png",
          "/diabawell_image_5_product_details.png",
          "/diabawell_image_6_premium_promo.png",
        ]
      : [product.image];

  const image = getImageUrl(selectedImage);

  return (
    <div className="product-page-wrapper">

      {/* TOP PRODUCT SECTION */}

      <div className="product-details-page">

        {/* LEFT IMAGE GALLERY */}

        <div className="product-gallery">

          <div className="product-main-image">
            <img
              src={image}
              alt={product.name}
            />
          </div>

          <div className="product-thumbnails">

            {productImages.map((img, index) => (
              <button
                key={index}
                type="button"
                className={`thumbnail ${
                  selectedImage === img ? "active" : ""
                }`}
                onClick={() => setSelectedImage(img)}
              >
                <img
                  src={getImageUrl(img)}
                  alt={`${product.name} ${index + 1}`}
                />
              </button>
            ))}

          </div>

        </div>

        {/* RIGHT PRODUCT INFORMATION */}

        <div className="product-details-info">

          <span className="product-tag">
            VEDAWELL AYURVEDA
          </span>

          <h1>{product.name}</h1>

          <p className="product-description">
            {product.description ||
              "Experience the goodness of Ayurveda with Vedawell Ayurveda."}
          </p>

          <div className="product-price">
            ₹{Number(product.price || 0).toLocaleString("en-IN")}
          </div>

          <div className="product-benefits">

            <p>
              <CheckCircle size={18} />
              Quality Product
            </p>

            <p>
              <CheckCircle size={18} />
              Ayurvedic Wellness
            </p>

            <p>
              <Truck size={18} />
              Delivery Available
            </p>

          </div>

          {/* QUANTITY */}

          <div className="quantity-selector">

            <span>Quantity:</span>

            <button
              type="button"
              onClick={() =>
                setQuantity(Math.max(1, quantity - 1))
              }
            >
              -
            </button>

            <span>{quantity}</span>

            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
            >
              +
            </button>

          </div>

          {/* ADD TO CART */}

          <button
            type="button"
            className="add-cart-button"
            onClick={() => {
              for (let i = 0; i < quantity; i++) {
                addToCart(product);
              }
            }}
          >
            <ShoppingBag size={19} />
            Add to Cart
          </button>

        </div>

      </div>

      {/* PRODUCT OVERVIEW - FULL WIDTH */}

      <section className="product-extra-info">

        <h2>Product Overview</h2>

        <p>
          Discover the Vedawell Ayurveda collection.
          Explore product information, packaging and
          quality details before making your purchase.
        </p>

        <div className="info-card">

          <h3>Product Highlights</h3>

          <ul>
            <li>Vedawell Ayurveda product</li>
            <li>Product category: {product.category}</li>
            <li>Product type: {product.type}</li>
            <li>Available for online purchase</li>
          </ul>

        </div>

        <div className="info-card">

          <h3>Ingredients & Composition</h3>

          <p>
            Please refer to the original product packaging
            for the complete ingredient list and composition.
          </p>

        </div>

        <div className="info-card">

          <h3>How to Use</h3>

          <p>
            Follow the usage instructions provided
            on the original product packaging.
            Consult a qualified healthcare professional
            if needed.
          </p>

        </div>

        <div className="info-card">

          <h3>Storage Instructions</h3>

          <p>
            Store according to the instructions
            mentioned on the product packaging.
          </p>

        </div>

      </section>

      {/* CUSTOMER REVIEWS - FULL WIDTH */}

      <section className="customer-reviews">

        <div className="reviews-heading">

          <h2>Customer Reviews</h2>

          <p>
            Share your experience with Vedawell Ayurveda.
          </p>

        </div>

        <div className="reviews-layout">

          {/* REVIEW FORM */}

          <div className="review-form-container">

            <h3>Write a Review</h3>

            <form
              onSubmit={submitReview}
              className="review-form"
            >

              <label>Your Name</label>

              <input
                type="text"
                placeholder="Enter your name"
                value={reviewName}
                onChange={(e) =>
                  setReviewName(e.target.value)
                }
                maxLength={60}
                required
              />

              <label>Your Rating</label>

              <select
                value={reviewRating}
                onChange={(e) =>
                  setReviewRating(Number(e.target.value))
                }
              >
                <option value={5}>★★★★★ - Excellent</option>
                <option value={4}>★★★★ - Very Good</option>
                <option value={3}>★★★ - Good</option>
                <option value={2}>★★ - Average</option>
                <option value={1}>★ - Poor</option>
              </select>

              <label>Your Review</label>

              <textarea
                placeholder="Write your experience..."
                value={reviewComment}
                onChange={(e) =>
                  setReviewComment(e.target.value)
                }
                maxLength={1000}
                rows={4}
                required
              />

              <button
                type="submit"
                className="submit-review-button"
              >
                Submit Review
              </button>

              {reviewMessage && (
                <p className="review-message">
                  {reviewMessage}
                </p>
              )}

            </form>

          </div>

          {/* APPROVED CUSTOMER REVIEWS */}

          <div className="review-list">

            <h3>What Our Customers Say</h3>

            {reviews.length === 0 ? (

              <p>
                No approved reviews yet.
                Be the first to share your experience!
              </p>

            ) : (

              reviews.map((review) => (

                <div
                  className="review-card"
                  key={review.id}
                >

                  <h4>{review.customerName}</h4>

                  <div className="review-stars">

                    {Array.from(
                      { length: review.rating },
                      (_, index) => (
                        <Star
                          key={index}
                          size={17}
                          fill="#e5a72d"
                          color="#e5a72d"
                        />
                      )
                    )}

                  </div>

                  <p>{review.comment}</p>

                  <small>
                    {new Date(
                      review.createdAt
                    ).toLocaleDateString("en-IN")}
                  </small>

                </div>

              ))

            )}

          </div>

        </div>

      </section>

    </div>
  );
}

export default ProductDetails;