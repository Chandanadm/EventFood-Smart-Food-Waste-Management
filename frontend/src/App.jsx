
import React, { useState } from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link
} from 'react-router-dom'

import './App.css'

import {
  FaLeaf,
  FaUtensils,
  FaHeart,
  FaArrowRight,
  FaCheckCircle,
  FaRecycle,
  FaUsers,
  FaHandHoldingHeart,
  FaHandsHelping,
  FaSeedling,
  FaBars,
  FaTimes,
  FaShieldAlt,
  FaTruck,
  FaGlobeAsia,
  FaMapMarkerAlt,
  FaEnvelope
} from 'react-icons/fa'

import Register from './pages/Register'
import Login from './pages/Login'
import OrganizerDashboard from './pages/OrganizerDashboard'
import NGODashboard from './pages/NGODashboard'
import AdminDashboard from './pages/AdminDashboard'

// =====================================
// HOMEPAGE
// =====================================

function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="ef-site">

      {/* NAVBAR */}

      <nav className="ef-navbar">
        <div className="ef-nav-container">

          <a href="#home" className="ef-logo" onClick={closeMenu}>
            <span className="ef-logo-icon">
              <FaLeaf />
            </span>
            <span>
              Event<span className="ef-logo-highlight">Food</span>
            </span>
          </a>

          <button
            className="ef-mobile-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>

          <div className={`ef-nav-links ${menuOpen ? 'ef-nav-open' : ''}`}>
            <a href="#home" onClick={closeMenu}>Home</a>
            <a href="#about" onClick={closeMenu}>About Us</a>
            <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
            <a href="#impact" onClick={closeMenu}>Our Impact</a>
            <a href="#contact" onClick={closeMenu}>Contact</a>
          </div>

          <div className="ef-nav-actions">
            <Link to="/login" className="ef-login-btn">
              Login
            </Link>

            <Link to="/register" className="ef-register-btn">
              Get Started <FaArrowRight />
            </Link>
          </div>

        </div>
      </nav>

      {/* HERO SECTION */}

      <section className="ef-hero" id="home">

        <div className="ef-hero-circle ef-circle-one"></div>
        <div className="ef-hero-circle ef-circle-two"></div>

        <div className="ef-hero-container">

          <div className="ef-hero-content">

            <div className="ef-hero-label">
              <FaLeaf />
              <span>FOOD WASTE MANAGEMENT PLATFORM</span>
            </div>

            <h1>
              Good Food.
              <br />
              <span>Greater Purpose.</span>
            </h1>

            <p className="ef-hero-description">
              Every event deserves a celebration, not food waste.
              EventFood connects event organizers with NGOs to
              share surplus food with people who need it.
            </p>

            <div className="ef-hero-buttons">

              <Link to="/register" className="ef-primary-btn">
                Start Donating <FaArrowRight />
              </Link>

              <a href="#how-it-works" className="ef-secondary-btn">
                Explore Platform
                <span className="ef-play-icon">▶</span>
              </a>

            </div>

            <div className="ef-hero-trust">
              <FaCheckCircle />
              <span>Simple. Responsible. Impactful.</span>
            </div>

            <div className="ef-hero-mini-stats">
              <div>
                <strong>01</strong>
                <span>Register</span>
              </div>

              <div className="ef-mini-divider"></div>

              <div>
                <strong>02</strong>
                <span>Connect</span>
              </div>

              <div className="ef-mini-divider"></div>

              <div>
                <strong>03</strong>
                <span>Share</span>
              </div>
            </div>

          </div>

          {/* HERO IMAGE */}

          <div className="ef-hero-visual">

            <div className="ef-visual-glow"></div>

            <div className="ef-food-image-card">

              <img
                src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85"
                alt="Fresh and healthy food prepared for sharing"
              />

              <div className="ef-image-overlay"></div>

              <div className="ef-food-image-top">
                <span className="ef-live-dot"></span>
                MAKING FOOD COUNT
              </div>

              <div className="ef-food-image-bottom">
                <div>
                  <span>Share food, spread happiness</span>
                  <strong>Every meal matters.</strong>
                </div>
                <FaHeart />
              </div>

            </div>

            <div className="ef-floating-card ef-floating-top">
              <div className="ef-floating-icon green">
                <FaUtensils />
              </div>
              <div>
                <strong>Surplus Food</strong>
                <span>Can become a meal</span>
              </div>
            </div>

            <div className="ef-floating-card ef-floating-bottom">
              <div className="ef-floating-icon orange">
                <FaHandHoldingHeart />
              </div>
              <div>
                <strong>Share with Care</strong>
                <span>Make a real difference</span>
              </div>
            </div>

            <div className="ef-floating-leaf ef-leaf-one">🌿</div>
            <div className="ef-floating-leaf ef-leaf-two">🍃</div>

          </div>

        </div>

        <div className="ef-hero-bottom">
          <span>SCROLL TO EXPLORE</span>
          <div className="ef-scroll-line"></div>
        </div>

      </section>

      {/* IMPACT STRIP */}

      <section className="ef-value-strip" id="impact">

        <div className="ef-value-container">

          <div className="ef-value-item">
            <div className="ef-value-icon">
              <FaUtensils />
            </div>
            <div>
              <h3>Save Food</h3>
              <p>Prevent unnecessary food waste</p>
            </div>
          </div>

          <div className="ef-value-item">
            <div className="ef-value-icon">
              <FaUsers />
            </div>
            <div>
              <h3>Connect People</h3>
              <p>Bring organizers and NGOs together</p>
            </div>
          </div>

          <div className="ef-value-item">
            <div className="ef-value-icon">
              <FaHeart />
            </div>
            <div>
              <h3>Feed People</h3>
              <p>Share surplus food with care</p>
            </div>
          </div>

          <div className="ef-value-item">
            <div className="ef-value-icon">
              <FaRecycle />
            </div>
            <div>
              <h3>Protect Nature</h3>
              <p>Support a sustainable future</p>
            </div>
          </div>

        </div>
      </section>

      {/* ABOUT SECTION */}

      <section className="ef-about ef-section-space" id="about">

        <div className="ef-about-container">

          <div className="ef-about-visual">

            <div className="ef-about-main-card">
              <img
                src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=900&q=85"
                alt="Fresh ingredients and prepared food"
              />

              <div className="ef-about-card-caption">
                <span>EVERY MEAL MATTERS</span>
                <strong>Waste less. Share more.</strong>
              </div>
            </div>

            <div className="ef-about-floating">
              <FaSeedling />
              <div>
                <strong>A better tomorrow</strong>
                <span>Starts with today's choices.</span>
              </div>
            </div>

            <div className="ef-about-decoration">✳</div>

          </div>

          <div className="ef-about-content">

            <span className="ef-section-label">
              <FaLeaf /> ABOUT EVENTFOOD
            </span>

            <h2>
              Turning Surplus Food Into
              <span> Something Meaningful.</span>
            </h2>

            <p>
              Large events often prepare more food than required.
              Instead of allowing safe surplus food to go to waste,
              EventFood creates a connection between event organizers
              and NGOs to help distribute available food responsibly.
            </p>

            <div className="ef-about-points">

              <div>
                <span><FaCheckCircle /></span>
                <p>Easy surplus food registration</p>
              </div>

              <div>
                <span><FaCheckCircle /></span>
                <p>Connect with charitable organizations</p>
              </div>

              <div>
                <span><FaCheckCircle /></span>
                <p>Manage donation requests efficiently</p>
              </div>

              <div>
                <span><FaCheckCircle /></span>
                <p>Track donation and collection status</p>
              </div>

            </div>

            <Link to="/register" className="ef-text-link">
              Join EventFood <FaArrowRight />
            </Link>

          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}

      <section className="ef-process ef-section-space" id="how-it-works">

        <div className="ef-section-heading">

          <span className="ef-section-label">
            <FaGlobeAsia /> HOW IT WORKS
          </span>

          <h2>
            Making Food Sharing
            <span> Simple & Meaningful.</span>
          </h2>

          <p>
            A simple three-step process that turns surplus food
            into an opportunity to help others.
          </p>

        </div>

        <div className="ef-process-grid">

          <div className="ef-process-card">
            <div className="ef-process-top">
              <span className="ef-process-number">01</span>
              <div className="ef-process-icon green-bg">
                <FaUtensils />
              </div>
            </div>

            <h3>Register Surplus Food</h3>

            <p>
              Event organizers provide food details, quantity,
              pickup location and collection time.
            </p>

            <div className="ef-process-footer">
              <span>ORGANIZER</span>
              <FaArrowRight />
            </div>
          </div>

          <div className="ef-process-card">
            <div className="ef-process-top">
              <span className="ef-process-number">02</span>
              <div className="ef-process-icon orange-bg">
                <FaHandsHelping />
              </div>
            </div>

            <h3>Connect with NGOs</h3>

            <p>
              NGOs browse available donations and submit
              requests for suitable food.
            </p>

            <div className="ef-process-footer">
              <span>NGO PARTNERS</span>
              <FaArrowRight />
            </div>
          </div>

          <div className="ef-process-card">
            <div className="ef-process-top">
              <span className="ef-process-number">03</span>
              <div className="ef-process-icon purple-bg">
                <FaTruck />
              </div>
            </div>

            <h3>Collect & Share</h3>

            <p>
              Approved donations are collected and distributed
              to people in need.
            </p>

            <div className="ef-process-footer">
              <span>MAKE AN IMPACT</span>
              <FaCheckCircle />
            </div>
          </div>

        </div>
      </section>

      {/* PLATFORM FEATURES */}

      <section className="ef-features ef-section-space">

        <div className="ef-features-container">

          <div className="ef-features-heading">

            <span className="ef-section-label">
              <FaShieldAlt /> BUILT FOR BETTER COORDINATION
            </span>

            <h2>
              One Platform.
              <br />
              <span>Three Powerful Roles.</span>
            </h2>

            <p>
              EventFood brings organizers, NGOs and administrators
              together through a role-based platform.
            </p>

            <Link to="/register" className="ef-primary-btn">
              Become a Partner <FaArrowRight />
            </Link>

          </div>

          <div className="ef-feature-list">

            <div className="ef-feature-item">
              <div className="ef-feature-icon">
                <FaUtensils />
              </div>
              <div>
                <h3>Event Organizers</h3>
                <p>Create donations, manage requests and track collections.</p>
              </div>
            </div>

            <div className="ef-feature-item">
              <div className="ef-feature-icon">
                <FaHandsHelping />
              </div>
              <div>
                <h3>NGO Organizations</h3>
                <p>Discover available food and request suitable donations.</p>
              </div>
            </div>

            <div className="ef-feature-item">
              <div className="ef-feature-icon">
                <FaShieldAlt />
              </div>
              <div>
                <h3>Administrators</h3>
                <p>Oversee platform users, donations and activity.</p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* CALL TO ACTION */}

      <section className="ef-cta-section">

        <div className="ef-cta-decoration">✳</div>

        <div className="ef-cta-content">

          <span className="ef-cta-label">
            <FaHeart /> BE PART OF THE CHANGE
          </span>

          <h2>
            Good Food Should
            <br />
            <span>Never Go To Waste.</span>
          </h2>

          <p>
            Join EventFood and help connect surplus food
            with people who need it.
          </p>

          <Link to="/register" className="ef-cta-button">
            Get Started Today <FaArrowRight />
          </Link>

        </div>

        <div className="ef-cta-illustration">
          <FaHandHoldingHeart />
        </div>

      </section>

      {/* FOOTER */}

      <footer className="ef-footer" id="contact">

        <div className="ef-footer-main">

          <div className="ef-footer-brand">

            <a href="#home" className="ef-logo">
              <span className="ef-logo-icon">
                <FaLeaf />
              </span>
              <span>
                Event<span className="ef-logo-highlight">Food</span>
              </span>
            </a>

            <p>
              Connecting surplus food with those who need it.
              Together, let's create a world with less food waste.
            </p>

          </div>

          <div className="ef-footer-column">
            <h3>Explore</h3>
            <a href="#home">Home</a>
            <a href="#about">About Us</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#impact">Our Impact</a>
          </div>

          <div className="ef-footer-column">
            <h3>Get Started</h3>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
            <Link to="/register">Become a Partner</Link>
          </div>

          <div className="ef-footer-column ef-contact-column">
            <h3>Our Mission</h3>
            <p><FaMapMarkerAlt /> Making food sharing easier</p>
            <p><FaEnvelope /> Connecting communities</p>
            <p><FaHeart /> Building a better future</p>
          </div>

        </div>

        <div className="ef-footer-bottom">
          <p>© 2026 EventFood. All Rights Reserved.</p>
          <p>Made with <FaHeart /> for a sustainable future.</p>
        </div>

      </footer>

    </div>
  )
}

// =====================================
// PROTECTED ROUTE
// =====================================

function ProtectedRoute({ allowedRole, children }) {
  const token = localStorage.getItem('eventfood_token')

  let user = null

  try {
    user = JSON.parse(
      localStorage.getItem('eventfood_user') || 'null'
    )
  } catch {
    user = null
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== allowedRole) {
    return <Navigate to="/" replace />
  }

  return children
}

// =====================================
// GUEST ROUTE
// =====================================

function GuestRoute({ children }) {
  const token = localStorage.getItem('eventfood_token')

  let user = null

  try {
    user = JSON.parse(
      localStorage.getItem('eventfood_user') || 'null'
    )
  } catch {
    user = null
  }

  if (token && user?.role === 'organizer') {
    return <Navigate to="/organizer-dashboard" replace />
  }

  if (token && user?.role === 'ngo') {
    return <Navigate to="/ngo-dashboard" replace />
  }

  if (token && user?.role === 'admin') {
    return <Navigate to="/admin-dashboard" replace />
  }

  return children
}

// =====================================
// MAIN APPLICATION
// =====================================

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<HomePage />} />

        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />

        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />

        <Route
          path="/organizer-dashboard"
          element={
            <ProtectedRoute allowedRole="organizer">
              <OrganizerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ngo-dashboard"
          element={
            <ProtectedRoute allowedRole="ngo">
              <NGODashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App
