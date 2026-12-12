import React from "react";
import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";

function Footer() {
  return (
    <footer className="vedawell-footer">
      <div className="footer-container">

        <div className="footer-about">
          <h2>Vedawell Ayurveda</h2>
          <p>Pure Herbs | Better Health | Naturally</p>
          <p>
            Bringing nature's goodness to your everyday wellness
            through Ayurveda.
          </p>
        </div>

        <div className="footer-links">
          <h3>Our Policies</h3>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms-conditions">Terms & Conditions</Link>
          <Link to="/refund-policy">Refund & Cancellation</Link>
          <Link to="/shipping-policy">Shipping & Delivery</Link>
        </div>

        <div className="footer-contact">
          <h3>Contact Us</h3>
          <p>
            <Mail size={16} />
            Email: Your Business Email
          </p>
          <p>
            <Phone size={16} />
            Phone: Your Business Number
          </p>
        </div>

      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Vedawell Ayurveda. All Rights Reserved.
      </div>
    </footer>
  );
}

export default Footer;