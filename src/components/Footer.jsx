import React from "react";
import { Link } from "react-router-dom";

import {
  Camera,
  Globe,
 Video,
  MessageCircle,
  Home,
  ShoppingBag,
  Leaf,
  Phone,
  ShieldCheck,
  FileText,
  RefreshCw,
  Truck,
  Mail,
  ArrowRight
} from "lucide-react";

function Footer() {

  const handleSubscribe = (e) => {
    e.preventDefault();
    alert("Thank you for subscribing to Vedawell Ayurveda!");
  };

  return (
    <footer className="vw-premium-footer">

      <div className="vw-footer-decoration">
        🌿
      </div>

      <div className="vw-footer-container">

        {/* BRAND SECTION */}

        <div className="vw-footer-brand">

          <div className="vw-footer-brand-name">

            <img
              src="/vedawell-logo.jpeg"
              alt="Vedawell Ayurveda"
            />

            <div>
              <h2>
                Vedawell <span>Ayurveda</span>
              </h2>

              <p>Pure Herbs | Better Health | Naturally</p>
            </div>

          </div>

          <p className="vw-footer-description">
            Bringing nature's goodness to your everyday
            wellness through the wisdom of Ayurveda.
          </p>

          <div className="vw-footer-socials">

            <a href="#" aria-label="Instagram">
              <Camera />
            </a>

            <a href="#" aria-label="Website">
              <Globe />
            </a>

            <a href="#" aria-label="Video">
              <Video />
            </a>

            <a href="#" aria-label="WhatsApp">
              <MessageCircle />
            </a>

          </div>

        </div>

        {/* QUICK LINKS */}

        <div className="vw-footer-column">

          <h3>Quick Links</h3>

          <Link to="/">
            <Home /> Home
          </Link>

          <Link to="/shop">
            <ShoppingBag /> Our Products
          </Link>

          <Link to="/about">
            <Leaf /> About Us
          </Link>

          <Link to="/contact">
            <Phone /> Contact Us
          </Link>

        </div>

        {/* POLICIES */}

        <div className="vw-footer-column">

          <h3>Our Policies</h3>

          <Link to="/privacy-policy">
            <ShieldCheck /> Privacy Policy
          </Link>

          <Link to="/terms">
            <FileText /> Terms & Conditions
          </Link>

          <Link to="/refund-policy">
            <RefreshCw /> Refund & Cancellation
          </Link>

          <Link to="/shipping-policy">
            <Truck /> Shipping & Delivery
          </Link>

        </div>

        {/* NEWSLETTER */}

        <div className="vw-footer-newsletter">

          <h3>Stay Connected</h3>

          <p>
            Get the latest updates, offers and
            Ayurvedic wellness tips.
          </p>

          <form onSubmit={handleSubscribe}>

            <div className="vw-newsletter-input">

              <Mail />

              <input
                type="email"
                placeholder="Enter your email"
                required
              />

              <button type="submit" aria-label="Subscribe">
                <ArrowRight />
              </button>

            </div>

          </form>

        </div>

      </div>

      {/* COPYRIGHT */}

      <div className="vw-footer-bottom">

        <span>🌿</span>

        <p>
          © 2026 Vedawell Ayurveda. All Rights Reserved.
        </p>

        <span>🌿</span>

      </div>

    </footer>
  );
}

export default Footer;