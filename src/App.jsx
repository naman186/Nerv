
import { useState } from "react";

import {
  ArrowRight,
  Sprout,
  Menu,
  Leaf,
  TrendingUp,
  CloudSun,
  ShieldCheck,
  ChartNoAxesCombined,
  Droplets,
  ChevronRight,
  Wheat,
  MapPin,
} from "lucide-react";

import Dashboard from "./pages/Dashboard";
import "./App.css";

function App() {
  const [showDashboard, setShowDashboard] = useState(false);

  // Open the farmer dashboard
  if (showDashboard) {
    return (
      <Dashboard
        onBack={() => setShowDashboard(false)}
      />
    );
  }

  const openDashboard = (e) => {
    e.preventDefault();
    setShowDashboard(true);
    window.scrollTo(0, 0);
  };

  return (
    <div className="app">
      {/* Navigation */}
      <nav className="navbar">
        <a href="#" className="brand">
          <div className="brand-icon">
            <Sprout size={25} />
          </div>
          <span>NERV<span className="brand-ai"> AI</span></span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About us</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <a
          href="#dashboard"
          className="nav-button"
          onClick={openDashboard}
        >
          Get Started <ArrowRight size={16} />
        </a>

        <button className="mobile-menu" aria-label="Menu">
          <Menu />
        </button>
      </nav>

      {/* Hero */}
      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="live-dot"></span>
              SMARTER FARMING STARTS HERE
            </div>

            <h1>
              Grow smarter.
              <br />
              <span>Earn better.</span>
            </h1>

            <p className="hero-description">
              Every field has potential. NERV AI helps farmers
              discover the right crops, understand their soil,
              and make smarter farming decisions for a better
              harvest and a better income.
            </p>

            <div className="hero-actions">
              <a
                href="#dashboard"
                className="primary-button"
                onClick={openDashboard}
              >
                Get Crop Recommendation
                <ArrowRight size={18} />
              </a>

              <a href="#how-it-works" className="secondary-button">
                Explore how it works
                <ChevronRight size={18} />
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-icon">
                <ShieldCheck size={20} />
              </div>
              <span>Smarter decisions for a stronger harvest</span>
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200"
              alt="Beautiful green agricultural fields"
            />

            <div className="image-label">
              <div className="label-icon">
                <Leaf size={19} />
              </div>
              <div>
                <strong>Farm with intelligence</strong>
                <span>Let data guide your next crop</span>
              </div>
            </div>

            <div className="floating-card">
              <div className="floating-icon">
                <TrendingUp size={20} />
              </div>
              <div>
                <strong>Better crop decisions</strong>
                <span>Powered by agricultural insights</span>
              </div>
            </div>
          </div>
        </section>

        {/* Introduction */}
        <section className="intro-section" id="about">
          <div className="section-heading">
            <span className="section-tag">WHY NERV AI?</span>
            <h2>
              Farming should be a
              <br />
              <span>calculated decision.</span>
            </h2>
            <p>
              Choosing what to grow shouldn't be a guessing game.
              We bring agricultural information and intelligent
              recommendations together to help farmers make
              informed decisions.
            </p>
          </div>

          <div className="stats-grid">
            <div className="stat-item">
              <Sprout />
              <h3>Right Crop</h3>
              <p>Find crops suitable for your soil and season.</p>
            </div>

            <div className="stat-item">
              <TrendingUp />
              <h3>Better Returns</h3>
              <p>Understand estimated costs and earning potential.</p>
            </div>

            <div className="stat-item">
              <CloudSun />
              <h3>Season Smart</h3>
              <p>Make decisions based on growing conditions.</p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="features-section" id="features">
          <div className="features-heading">
            <div>
              <span className="section-tag">WHAT WE OFFER</span>
              <h2>Everything your farm needs.</h2>
            </div>
            <p>
              From understanding your soil to exploring
              crop profitability, make every farming
              decision count.
            </p>
          </div>

          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon"><Leaf /></div>
              <h3>Soil Analysis</h3>
              <p>
                Understand soil conditions and discover
                crops that match your land.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon"><ChartNoAxesCombined /></div>
              <h3>Crop Prediction</h3>
              <p>
                Explore suitable crops based on location,
                soil and growing season.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon"><TrendingUp /></div>
              <h3>Profit Estimation</h3>
              <p>
                Compare expected investment, revenue
                and potential returns.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon"><Droplets /></div>
              <h3>Smart Farming</h3>
              <p>
                Make informed choices about water,
                growing conditions and crop care.
              </p>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="process-section" id="how-it-works">
          <div className="section-heading">
            <span className="section-tag">SIMPLE PROCESS</span>
            <h2>Three steps to smarter farming.</h2>
            <p>
              Getting started with NERV AI is simple.
              Tell us about your farm and explore
              intelligent crop recommendations.
            </p>
          </div>

          <div className="process-grid">
            <div className="process-card">
              <span className="step-number">01</span>
              <MapPin />
              <h3>Tell us about your farm</h3>
              <p>
                Enter your location, soil type,
                land area and farming conditions.
              </p>
            </div>

            <div className="process-card">
              <span className="step-number">02</span>
              <ChartNoAxesCombined />
              <h3>Analyse your farm</h3>
              <p>
                Your farming information is used
                to evaluate suitable crop options.
              </p>
            </div>

            <div className="process-card">
              <span className="step-number">03</span>
              <Wheat />
              <h3>Discover your crops</h3>
              <p>
                Explore crop recommendations,
                estimated yield and profitability.
              </p>
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="cta-section" id="recommend">
          <div>
            <span className="section-tag">YOUR FARM. YOUR FUTURE.</span>
            <h2>
              Make your next harvest
              <br />
              your smartest one yet.
            </h2>
            <p>
              Start making informed farming decisions
              with NERV AI.
            </p>

            <a
              href="#dashboard"
              className="cta-button"
              onClick={openDashboard}
            >
              Get Started <ArrowRight size={18} />
            </a>
          </div>

          <div className="cta-decoration">
            <Sprout size={145} strokeWidth={0.8} />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <a href="#" className="brand">
          <div className="brand-icon"><Sprout size={22} /></div>
          <span>NERV<span className="brand-ai"> AI</span></span>
        </a>

        <p>Smarter farming. Better tomorrow.</p>

        <span className="copyright">
          © 2026 NERV AI. All rights reserved.
        </span>
      </footer>
    </div>
  );
}

export default App;
