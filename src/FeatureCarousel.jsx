import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Dumbbell,
  Pause,
  PersonStanding,
  Play,
  ScanLine,
  Utensils,
} from 'lucide-react'
import './carousel.css'

const slideDurationMs = 3000

const features = [
  {
    title: 'Calorie Detection',
    icon: ScanLine,
    description: 'Take a photo of your plate to see an estimated calorie breakdown for each food.',
    href: '/features.html#feat-calorie',
    preview: 'Meal scan',
    number: '445',
    unit: 'kcal',
    rows: [
      ['Rice', '206 kcal'],
      ['Chicken', '165 kcal'],
      ['Olive oil', '40 kcal'],
      ['Broccoli', '34 kcal'],
    ],
  },
  {
    title: 'Posture Analysis',
    icon: PersonStanding,
    description: 'Use your camera to check your alignment and see where your form needs attention.',
    href: '/features.html#feat-posture',
    preview: 'Posture score',
    number: '61',
    score: true,
    unit: 'out of 100',
    rows: [
      ['Shoulders', 'Level'],
      ['Spine', 'Misaligned'],
      ['Posture', 'Slouch detected'],
    ],
  },
  {
    title: 'AI Diet Plans',
    icon: Utensils,
    description: 'Plan a day of meals around your goals, food preferences and schedule.',
    href: '/features.html#feat-diet',
    preview: 'Today’s menu',
    rows: [
      ['Breakfast', 'Oats and berries'],
      ['Lunch', 'Chicken rice bowl'],
      ['Snack', 'Greek yogurt'],
      ['Dinner', 'Vegetable curry'],
    ],
  },
  {
    title: 'Smart Workouts',
    icon: Dumbbell,
    description:
      'Find exercises that match your experience, available equipment and training goals.',
    href: '/features.html#feat-exercise',
    preview: 'Full-body workout',
    rows: [
      ['Squats', '3 × 12 reps'],
      ['Push-ups', '3 × 8 reps'],
      ['Lunges', '3 × 10 reps'],
      ['Plank', '30 sec'],
    ],
  },
  {
    title: 'Personal AI Coach',
    icon: Bot,
    description: 'Ask questions about training or meals and get ideas that fit your day.',
    href: '/features.html#feat-ai',
    preview: 'Coach chat',
    messages: [
      'Can I train without weights?',
      'Yes. Try a bodyweight routine with squats, push-ups and lunges.',
    ],
  },
  {
    title: 'Real-Time Feedback',
    icon: Activity,
    waveform: true,
    description:
      'Follow live rep counts and hear form cues while you move, without checking your screen.',
    href: '/demo.html#showcase-posture',
    preview: 'Live coaching',
    messages: ['Squat · Rep 8 of 12', 'Keep your back straight.'],
  },
]

function FeaturePreview({ feature }) {
  return (
    <div className="feature-preview">
      <div className="preview-heading">
        <feature.icon size={23} />
        {feature.preview}
        <span>Example</span>
      </div>
      <div className="preview-body">
        {feature.number && (
          <div className={feature.score ? 'preview-ring score' : 'preview-ring'}>
            <strong>{feature.number}</strong>
            <span>{feature.unit}</span>
          </div>
        )}
        {feature.rows && (
          <ul className="preview-rows">
            {feature.rows.map(([key, value]) => (
              <li key={key}>
                <span>{key}</span>
                <strong>{value}</strong>
              </li>
            ))}
          </ul>
        )}
        {feature.messages && (
          <div className="preview-messages">
            {feature.waveform && (
              <div className="preview-wave">
                {[
                  14, 24, 17, 36, 22, 13, 31, 42, 28, 17, 36, 19, 12, 25, 41, 23, 13, 18, 32, 20,
                  12, 22, 14,
                ].map((height, i) => (
                  <span key={i} style={{ height }} />
                ))}
              </div>
            )}
            {feature.messages.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function useRotation(section, paused, index, setIndex) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let inView = false
    const update = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.45
        update()
      },
      { threshold: 0.45 },
    )
    observer.observe(section.current)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [section])

  useEffect(() => {
    if (paused || !visible) return
    const timer = setTimeout(() => setIndex((index + 1) % features.length), slideDurationMs)
    return () => clearTimeout(timer)
  }, [paused, visible, index, setIndex])
}

export default function FeatureCarousel() {
  const section = useRef(null)
  const touch = useRef(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hoveringLink, setHoveringLink] = useState(false)
  useRotation(section, paused || hoveringLink, index, setIndex)
  const feature = features[index]

  function move(step) {
    setIndex((current) => (current + step + features.length) % features.length)
  }

  function handleSwipe(event) {
    const start = touch.current
    touch.current = null
    if (!start) return
    const end = event.changedTouches[0]
    const dx = end.clientX - start.clientX
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) {
      move(dx < 0 ? 1 : -1)
    }
  }

  return (
    <section
      className="home-screen feature-carousel"
      id="feature-tour"
      ref={section}
      aria-label="Fitzer features"
      aria-roledescription="carousel"
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          setPaused(true)
          move(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
      onTouchStart={(event) => {
        touch.current = event.touches.length === 1 ? event.touches[0] : null
      }}
      onTouchEnd={handleSwipe}
    >
      <div className="container">
        <div className="feature-stage">
          <div className="feature-copy">
            <p className="eyebrow">Explore Fitzer</p>
            <div
              key={feature.title}
              className="feature-details"
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${features.length}`}
            >
              <h2>{feature.title}</h2>
              <p>{feature.description}</p>
            </div>
            <a
              className="start-button"
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setHoveringLink(true)
              }}
              onPointerLeave={() => setHoveringLink(false)}
              onFocus={() => setPaused(true)}
              href={feature.href}
              aria-label={`Explore ${feature.title}`}
            >
              Explore feature <ArrowUpRight size={18} />
            </a>
          </div>
          <FeaturePreview key={feature.title} feature={feature} />
        </div>

        <div className="carousel-controls">
          <button type="button" aria-label="Previous feature" onClick={() => move(-1)}>
            <ArrowLeft />
          </button>
          <div className="carousel-pickers">
            {features.map((item, i) => (
              <button
                key={item.title}
                type="button"
                aria-label={`Show ${item.title}`}
                title={item.title}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
          <button type="button" aria-label="Next feature" onClick={() => move(1)}>
            <ArrowRight />
          </button>
          <button
            type="button"
            className="carousel-play"
            aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <span className="sr-only" aria-live={paused ? 'polite' : 'off'}>
            {feature.title}, {index + 1} of {features.length}
          </span>
        </div>
      </div>
    </section>
  )
}
