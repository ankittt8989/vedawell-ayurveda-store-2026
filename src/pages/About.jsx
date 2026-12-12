import React from "react";
import { Leaf, Heart, Sprout, ShieldCheck } from "lucide-react";

function About() {
  return (
    <div className="about-page">

      <section className="about-hero">
        <span>OUR STORY</span>
        <h1>About Vedawell Ayurveda</h1>
        <p>
          Pure Herbs | Better Health | Naturally
        </p>
      </section>

      <section className="about-intro">

        <div className="about-symbol">
          <Leaf size={90} />
          <h2>VEDAWELL</h2>
          <span>AYURVEDA</span>
        </div>

        <div className="about-text">
          <span>WELCOME TO VEDAWELL</span>

          <h2>
            Inspired by Nature,
            <br />
            Rooted in Ayurveda.
          </h2>

          <p>
            Vedawell Ayurveda is a brand inspired by
            traditional Ayurvedic heritage and the
            goodness of nature.
          </p>

          <p>
            Our goal is to bring our collection of
            Ayurvedic wellness products closer to
            customers through a simple and convenient
            shopping experience.
          </p>
        </div>

      </section>

      <section className="about-values">

        <div className="about-heading">
          <span>WHAT WE BELIEVE</span>
          <h2>Our Brand Values</h2>
        </div>

        <div className="value-grid">

          <div className="value-card">
            <Leaf />
            <h3>Nature Inspired</h3>
            <p>Inspired by the goodness of nature.</p>
          </div>

          <div className="value-card">
            <Heart />
            <h3>Customer First</h3>
            <p>Focused on a better customer experience.</p>
          </div>

          <div className="value-card">
            <Sprout />
            <h3>Ayurvedic Heritage</h3>
            <p>Inspired by traditional Ayurvedic knowledge.</p>
          </div>

          <div className="value-card">
            <ShieldCheck />
            <h3>Transparency</h3>
            <p>Clear product information and communication.</p>
          </div>

        </div>

      </section>

      <section className="about-bottom">
        <h2>Discover the Vedawell Collection</h2>
        <p>Explore our range of Ayurvedic products.</p>
        <a href="/shop">Explore Products →</a>
      </section>

    </div>
  );
}

export default About;