import { useState } from 'react'
import { ArrowRight, Play } from 'lucide-react'
import './hero.css'

function HeroText() {
  return (
    <div className="hero-copy">
      <p className="eyebrow">Train · Fuel · Transform</p>
      <h1 id="hero-title">
        <span>Create Your</span> <span>Dream Body</span>
      </h1>
      <p className="hero-description">
        Your way to health and strength! We offer AI-powered food calorie detection, real-time
        posture correction, personalised nutrition plans, and elite workout intelligence.
      </p>
      <div className="hero-buttons">
        <a className="start-button" href="/exercise">
          Start Free <ArrowRight size={19} />
        </a>
        <a className="demo-button" href="/demo">
          <span>
            <Play size={14} fill="currentColor" />
          </span>
          Watch AI Demo
        </a>
      </div>
    </div>
  )
}

function Dumbbells() {
  const [ready, setReady] = useState(false)
  return (
    <div className="hero-stage">
      <div className="speed-lines" aria-hidden="true" />
      <div className={ready ? 'weights landed' : 'weights'}>
        <picture>
          <source media="(max-width: 480px)" type="image/webp" srcSet="/dumbell-480.webp" />
          <source
            type="image/webp"
            srcSet="/dumbell-480.webp 480w, /dumbell.webp 870w"
            sizes="(max-width: 920px) and (orientation: portrait) 90vw, 48vw"
          />
          <img
            src="/dumbell.png"
            alt="Fitzer Dumbbells"
            width="870"
            height="740"
            fetchPriority="high"
            onLoad={() => setReady(true)}
          />
        </picture>
      </div>
    </div>
  )
}

export default function Hero() {
  return (
    <section className="hero home-intro home-screen" id="hero" aria-labelledby="hero-title">
      <div className="hero-inner">
        <HeroText />
        <Dumbbells />
      </div>
    </section>
  )
}
