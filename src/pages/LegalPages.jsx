import React from "react";
import { Link, useLocation } from "react-router-dom";

const policies = {
  "/privacy-policy": {
    title: "Privacy Policy",
    intro: "Your privacy is important to Vedawell Ayurveda.",
    sections: [
      {
        heading: "Information We Collect",
        text: "We may collect your name, phone number, email address, delivery address and order details when you place an order."
      },
      {
        heading: "How We Use Your Information",
        text: "Your information is used to process orders, arrange deliveries, provide customer support and improve our services."
      },
      {
        heading: "Data Protection",
        text: "We take reasonable measures to protect your personal information from unauthorized access or misuse."
      },
      {
        heading: "Contact Us",
        text: "For privacy-related questions, contact us using the details provided on our Contact page."
      }
    ]
  },

  "/terms-conditions": {
    title: "Terms & Conditions",
    intro: "By using the Vedawell Ayurveda website, you agree to these terms.",
    sections: [
      {
        heading: "Website Usage",
        text: "You agree to use this website only for lawful purposes and to provide accurate information when placing an order."
      },
      {
        heading: "Product Information",
        text: "We try to display accurate product descriptions, images and prices. Product information may be updated from time to time."
      },
      {
        heading: "Orders",
        text: "Orders are subject to acceptance and availability. We reserve the right to contact customers to verify order details."
      },
      {
        heading: "Health Disclaimer",
        text: "Our products are not a substitute for professional medical advice, diagnosis or treatment. Consult a qualified healthcare professional before using products for a medical concern."
      },
      {
        heading: "Changes to Terms",
        text: "Vedawell Ayurveda may update these terms when necessary."
      }
    ]
  },

  "/refund-policy": {
    title: "Refund & Cancellation Policy",
    intro: "Please read our refund and cancellation terms before placing an order.",
    sections: [
      {
        heading: "Order Cancellation",
        text: "To request cancellation, contact our customer support as soon as possible. Cancellation may not be possible once an order has been dispatched."
      },
      {
        heading: "Damaged or Incorrect Products",
        text: "If you receive a damaged, defective or incorrect product, contact us with your order details and clear photographs of the issue."
      },
      {
        heading: "Refund Processing",
        text: "Approved refunds will be processed using a method communicated by our customer support team."
      },
      {
        heading: "Refund Eligibility",
        text: "Refund eligibility, return conditions and applicable timelines will be subject to the final policy published by Vedawell Ayurveda and applicable law."
      }
    ]
  },

  "/shipping-policy": {
    title: "Shipping & Delivery Policy",
    intro: "We aim to deliver your Vedawell Ayurveda products safely.",
    sections: [
      {
        heading: "Order Processing",
        text: "Orders are processed after successful order confirmation."
      },
      {
        heading: "Delivery Timeline",
        text: "Estimated delivery timelines will be communicated to customers after order confirmation. Actual delivery may vary depending on the delivery location and courier service."
      },
      {
        heading: "Shipping Charges",
        text: "Applicable shipping charges, if any, will be displayed or communicated before order confirmation."
      },
      {
        heading: "Delivery Issues",
        text: "If your order is delayed or you face a delivery issue, contact our customer support with your order ID."
      }
    ]
  }
};

function LegalPages() {
  const location = useLocation();
  const policy = policies[location.pathname];

  if (!policy) {
    return <h2>Page not found</h2>;
  }

  return (
    <div className="legal-page">
      <div className="legal-container">
        <span className="legal-brand">VEDAWELL AYURVEDA</span>

        <h1>{policy.title}</h1>

        <p className="legal-intro">{policy.intro}</p>

        {policy.sections.map((section, index) => (
          <section className="legal-section" key={index}>
            <h2>{section.heading}</h2>
            <p>{section.text}</p>
          </section>
        ))}

        <Link to="/" className="legal-back-btn">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default LegalPages;