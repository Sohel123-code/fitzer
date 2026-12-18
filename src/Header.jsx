import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, Menu, Moon, Sun, X } from 'lucide-react'
import { useAuth } from './useAuth'
import { useTheme } from './ThemeContext'
import './header.css'

const primary = [
  ['Home', '/'],
  ['Exercises', '/exercise.html'],
  ['Diet Plans', '/diet.html'],
  ['AI Coach', '/coach.html'],
]

const explore = [
  ['Features', '/features.html'],
  ['AI Demo', '/demo.html'],
]

const visitorLinks = [primary[0], explore[0]]

export function BrandMark() {
  return (
    <>
      <img src="/fitzer.svg" alt="" width="40" height="33" />
      Fitzer
    </>
  )
}

export function Brand() {
  return (
    <a href="/" className="brand" aria-label="Fitzer home">
      <BrandMark />
    </a>
  )
}

export default function Header() {
  const { user } = useAuth()
  const { light, toggleTheme } = useTheme()
  const [menu, setMenu] = useState(null)
  const [hash, setHash] = useState(location.hash)
  const header = useRef(null)
  const mobileButton = useRef(null)
  const exploreButton = useRef(null)
  const home = ['/', '/index.html'].includes(location.pathname)
  const current = home ? '/' + hash : location.pathname
  const exploring = explore.some(([, url]) => current === url)
  const close = () => setMenu(null)

  useEffect(() => {
    const sync = () => setHash(location.hash)
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    if (!menu) return
    const dismiss = (event) => {
      if (!header.current?.contains(event.target)) close()
    }
    const escape = (event) => {
      if (event.key === 'Escape') {
        const trigger = menu === 'mobile' ? mobileButton : exploreButton
        close()
        trigger.current?.focus()
      }
    }
    const breakpoint = matchMedia('(max-width: 920px)')
    breakpoint.addEventListener('change', close)
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      breakpoint.removeEventListener('change', close)
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [menu])

  function link([label, href]) {
    return (
      <a
        key={href}
        href={href}
        onClick={close}
        aria-current={current === href ? 'page' : undefined}
      >
        {label}
      </a>
    )
  }

  return (
    <header ref={header} className="site-header">
      <div className="header-inner">
        <Brand />
        <div className="site-actions">
          <button
            className="theme-button"
            onClick={toggleTheme}
            aria-label="Toggle light and dark mode"
          >
            {light ? <Moon size={19} /> : <Sun size={19} />}
          </button>
          <a className="site-action" href={user ? '/profile.html' : '/login.html'}>
            {user?.avatar_url && <img src={user.avatar_url} alt="" referrerPolicy="no-referrer" />}
            {user ? 'Dashboard' : 'Login'}
            <ArrowUpRight size={16} />
          </a>
          <button
            ref={mobileButton}
            className="menu-button"
            aria-controls="main-menu"
            aria-expanded={menu === 'mobile'}
            aria-label={menu === 'mobile' ? 'Close menu' : 'Open menu'}
            onClick={() => setMenu(menu === 'mobile' ? null : 'mobile')}
          >
            {menu === 'mobile' ? <X /> : <Menu />}
          </button>
        </div>
        <nav
          aria-label="Main navigation"
          id="main-menu"
          className={menu === 'mobile' ? 'site-nav open' : 'site-nav'}
        >
          {(user ? primary : visitorLinks).map(link)}
          {user && (
            <div className="explore">
              <button
                ref={exploreButton}
                aria-expanded={menu === 'explore'}
                aria-controls="explore-links"
                className={exploring ? 'current' : undefined}
                onClick={() => setMenu(menu === 'explore' ? null : 'explore')}
              >
                Explore <ChevronDown size={15} />
              </button>
              <div id="explore-links" hidden={!menu}>
                {explore.map(link)}
              </div>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
