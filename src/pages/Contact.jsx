import React, { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send } from "lucide-react";

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Thank you for contacting Vedawell Ayurveda!");
    setForm({
      name: "",
      email: "",
      subject: "",
      message: ""
    });
  };

  return (
    <div className="contact-page">

      <section className="contact-hero">
        <span>GET IN TOUCH</span>
        <h1>We'd Love to Hear From You</h1>
        <p>Have a question? We're here to help.</p>
      </section>

      <section className="contact-container">

        <div className="contact-info">

          <span>CONTACT VEDAWELL</span>
          <h2>Let's Connect</h2>

          <p>
            Have questions about our products or orders?
            Send us a message.
          </p>

          <div className="contact-detail">
            <Mail />
            <div>
              <h4>Email Us</h4>
              <p>Add your business email here</p>
            </div>
          </div>

          <div className="contact-detail">
            <Phone />
            <div>
              <h4>Call Us</h4>
              <p>Add your business phone number</p>
            </div>
          </div>

          <div className="contact-detail">
            <MapPin />
            <div>
              <h4>Our Location</h4>
              <p>Add your business address</p>
            </div>
          </div>

          <div className="contact-detail">
            <Clock />
            <div>
              <h4>Business Hours</h4>
              <p>Monday – Saturday</p>
            </div>
          </div>

        </div>

        <div className="contact-form-box">

          <h2>Send Us a Message</h2>

          <form onSubmit={handleSubmit}>

            <label>Your Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              required
              value={form.name}
              onChange={(e) =>
                setForm({...form, name: e.target.value})
              }
            />

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              required
              value={form.email}
              onChange={(e) =>
                setForm({...form, email: e.target.value})
              }
            />

            <label>Subject</label>
            <input
              type="text"
              placeholder="Enter subject"
              required
              value={form.subject}
              onChange={(e) =>
                setForm({...form, subject: e.target.value})
              }
            />

            <label>Your Message</label>
            <textarea
              placeholder="Write your message..."
              rows="5"
              required
              value={form.message}
              onChange={(e) =>
                setForm({...form, message: e.target.value})
              }
            />

            <button type="submit">
              Send Message <Send size={16} />
            </button>

          </form>

        </div>

      </section>

    </div>
  );
}

export default Contact;