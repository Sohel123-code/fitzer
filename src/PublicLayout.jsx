import { useEffect } from 'react'
import Header, { Brand } from './Header'
import './landing.css'

const socials = [
  ['X', 'X', import.meta.env.VITE_X_URL],
  ['Instagram', 'IG', import.meta.env.VITE_INSTAGRAM_URL],
  ['LinkedIn', 'in', import.meta.env.VITE_LINKEDIN_URL],
].filter(([, , url]) => url?.startsWith('https://'))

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
              {socials.length > 0 && (
                <div className="social-links">
                  {socials.map(([name, label, url]) => (
                    <a
                      key={name}
                      href={url}
                      aria-label={name}
                      className="social-link"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              )}
            </div>
            <div className="footer-col">
              <h4>Product</h4>
              <ul>
                <li>
                  <a href="/exercise">Exercises</a>
                </li>
                <li>
                  <a href="/diet">Diet Plans</a>
                </li>
                <li>
                  <a href="/aicoach">AI Coach</a>
                </li>
                <li>
                  <a href="/profile">Profile</a>
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Features</h4>
              <ul>
                <li>
                  <a href="/features#feat-calorie">Calorie Detection</a>
                </li>
                <li>
                  <a href="/features#feat-posture">Posture Correction</a>
                </li>
                <li>
                  <a href="/demo">AI Demo</a>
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
                  <a href="/aicoach">AI Support</a>
                </li>
                <li>
                  <a href="/info?page=privacy">Privacy Policy</a>
                </li>
                <li>
                  <a href="/info?page=terms">Terms of Service</a>
                </li>
                <li>
                  <a href="/info?page=contact">Contact</a>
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
