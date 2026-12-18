import React from "react";
import { Link } from "react-router-dom";
import "../App.css";

function Home() {
  return (
    <div className="website">

      {/* PREMIUM FULL WIDTH HERO BANNER */}

      <section className="vw-premium-banner" id="home">
        <img
          src="/vedawell-home-banner.png"
          alt="Vedawell Ayurveda Premium Herbal Collection"
        />
        <Link
  to="/shop"
  className="vw-banner-collection-link"
  aria-label="Explore Our Collection"
/>
      </section>

     
      {/* PREMIUM WELCOME SECTION */}

<section className="vw-welcome">

  <div className="vw-welcome-container">

    {/* LEFT CONTENT */}

    <div className="vw-welcome-content">

      <div className="vw-welcome-label">
        <span>WELCOME TO VEDAWELL AYURVEDA</span>
        <span className="vw-label-line"></span>
        <span className="vw-label-leaf">🌿</span>
      </div>

      <h2>
        Nature's Goodness,
        <br />
        <span>Inspired by Ayurveda.</span>
      </h2>

      <div className="vw-heading-line"></div>

      <p className="vw-welcome-description">
        Welcome to Vedawell Ayurveda, your destination
        for thoughtfully presented Ayurvedic wellness
        products. We bring together the wisdom of
        traditional Ayurveda and our passion for
        natural wellness.
      </p>

      {/* BENEFITS */}

      <div className="vw-benefits">

        <div className="vw-benefit">
          <span className="vw-benefit-icon">🌿</span>
          <strong>Pure Herbs</strong>
        </div>

        <div className="vw-benefit">
          <span className="vw-benefit-icon">♡</span>
          <strong>Better Health</strong>
        </div>

        <div className="vw-benefit">
          <span className="vw-benefit-icon">♧</span>
          <strong>Naturally</strong>
        </div>

      </div>

      {/* BUTTON */}

      <Link to="/shop" className="vw-welcome-btn">
        Explore Our Collection
        <span>→</span>
      </Link>

    </div>

    {/* RIGHT IMAGE */}

    <div className="vw-welcome-visual">

      <div className="vw-image-circle"></div>

      <div className="vw-image-decoration">
        🌿
      </div>

      <img
        src="/welcome-herbs.png"
        alt="Vedawell Ayurveda Natural Herbal Ingredients"
        className="vw-welcome-main-image"
      />

    </div>

  </div>

</section>

     {/* PREMIUM PHILOSOPHY SECTION */}

<section className="vw-philosophy">

  <div className="vw-philosophy-leaf">🌿</div>

  <span className="vw-philosophy-label">
    OUR PHILOSOPHY
  </span>

  <h2>
    Rooted in Nature,
    <br />
    <span>Inspired by Ayurveda.</span>
  </h2>

  <p>
    Vedawell Ayurveda brings together a collection inspired
    by traditional Ayurvedic heritage. Explore our products
    and discover our approach to natural wellness.
  </p>

  <div className="vw-philosophy-features">

    <div className="vw-feature">
      <span>🌿</span>
      <div>
        <h3>Pure Herbs</h3>
        <p>Naturally Sourced</p>
      </div>
    </div>

    <div className="vw-feature">
      <span>💚</span>
      <div>
        <h3>Better Health</h3>
        <p>Holistic Wellness</p>
      </div>
    </div>

    <div className="vw-feature">
      <span>🌱</span>
      <div>
        <h3>Naturally</h3>
        <p>Safe & Sustainable</p>
      </div>
    </div>

  </div>

  <Link to="/shop" className="vw-philosophy-btn">
    Explore Products <span>→</span>
  </Link>

</section>
      {/* FOOTER IS MANAGED GLOBALLY THROUGH APP.JSX */}

    </div>
  );
}

export default Home;