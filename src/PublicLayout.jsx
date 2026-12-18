import { useEffect } from 'react'
import Header, { Brand } from './Header'
import './landing.css'

export default function PublicLayout({ children }) {
  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <>
      <Header />
      <main className="landing-root">{children}</main>
      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <Brand />
              <p>
                AI-powered fitness intelligence for the modern world. Train smarter, eat better,
                live fitter.
              </p>
              <div className="social-links">
                <a href="/" aria-label="Twitter" className="social-link">
                  X
                </a>
                <a href="/" aria-label="Instagram" className="social-link">
                  IG
                </a>
                <a href="/" aria-label="LinkedIn" className="social-link">
                  in
                </a>
              </div>
            </div>
            <div className="footer-col">
              <h4>Product</h4>
              <ul>
                <li>
                  <a href="/exercise.html">Exercises</a>
                </li>
                <li>
                  <a href="/diet.html">Diet Plans</a>
                </li>
                <li>
                  <a href="/coach.html">AI Coach</a>
                </li>
                <li>
                  <a href="/profile.html">Profile</a>
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Features</h4>
              <ul>
                <li>
                  <a href="/features.html#feat-calorie">Calorie Detection</a>
                </li>
                <li>
                  <a href="/features.html#feat-posture">Posture Correction</a>
                </li>
                <li>
                  <a href="/demo.html">AI Demo</a>
                </li>
                <li>
                  <a href="/#stats">Tech Engines</a>
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Support</h4>
              <ul>
                <li>
                  <a href="/coach.html">AI Support</a>
                </li>
                <li>
                  <a href="/">Privacy Policy</a>
                </li>
                <li>
                  <a href="/">Terms of Service</a>
                </li>
                <li>
                  <a href="/">Contact</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2026 Fitzer Inc. All rights reserved.</p>
            <p>Built with passion for a healthier world.</p>
          </div>
        </div>
      </footer>
    </>
  )
}
