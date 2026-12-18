import React from 'react'
import { Bot } from 'lucide-react'
import Header from './Header'
import './cinematic.css'

/* ─────────────────────────────────────────────
   Shared cinematic layout wrapper for every page
   ───────────────────────────────────────────── */

export function CinematicLayout({ children, fab = null }) {
  return (
    <>
      <Header />
      <main className="cn-page">{children}</main>
      {fab}
    </>
  )
}

/* ── Floating Action Button (AI Coach) ── */
export function AiFab() {
  return (
    <a href="/coach.html" className="cn-fab" aria-label="Open AI Coach">
      <Bot size={22} />
    </a>
  )
}

/* ── Kicker label ── */
export function Kicker({ num, label }) {
  return (
    <p className="cn-kicker">
      <span>{num}</span>
      {label}
    </p>
  )
}

export function ScrollReveal({ children, delay = 0, className = '' }) {
  const ref = React.useRef(null)
  const [isVisible, setIsVisible] = React.useState(false)

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(28px)',
        transition: `opacity 0.65s cubic-bezier(0.22,1,0.36,1), transform 0.65s cubic-bezier(0.22,1,0.36,1)`,
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}
