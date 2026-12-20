import { LazyMotion, m, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  AudioLines,
  CalendarDays,
  ChartNoAxesCombined,
  Dumbbell,
  PersonStanding,
  ScanLine,
  Target,
} from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import Hero from './Hero'
import FeatureCarousel from './FeatureCarousel'
import Preloader from './Preloader'
import PublicLayout from './PublicLayout'

import './overview.css'

const steps = [
  {
    icon: Target,
    title: 'Set your goals',
    description: 'Share your goals, schedule and food preferences.',
  },
  {
    icon: CalendarDays,
    title: 'Get your plan',
    description: 'Fitzer tailors workouts and meals to your routine.',
  },
  {
    icon: ChartNoAxesCombined,
    title: 'Track your progress',
    description: 'Log meals and workouts to see your progress each week.',
  },
]

const tools = [
  {
    id: 'stat-cv',
    icon: Dumbbell,
    title: 'Workout tracking',
    description: 'Pick an exercise and let your camera count each rep.',
    href: '/exercise',
  },
  {
    id: 'stat-posture-eng',
    icon: PersonStanding,
    title: 'Posture checks',
    description: 'See where to adjust your form as you move.',
    href: '/demo#showcase-posture',
  },
  {
    id: 'stat-nutrition-eng',
    icon: ScanLine,
    title: 'Meal scanner',
    description: 'Snap a photo to estimate calories and macros.',
    href: '/demo#showcase-scan',
  },
  {
    id: 'stat-voice-eng',
    icon: AudioLines,
    title: 'Voice coaching',
    description: 'Hear rep counts and form cues as you train.',
    href: '/exercise',
  },
]

// Keep the Framer gestures bundle off the initial render path.
async function loadMotion() {
  const overview = document.querySelector('.home-overview')
  if (overview && 'IntersectionObserver' in window) {
    await new Promise((resolve) => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return
          observer.disconnect()
          resolve()
        },
        { rootMargin: '75% 0px' },
      )
      observer.observe(overview)
    })
  }
  return (await import('./overviewMotion')).default
}

const groupVariants = {
  visible: { transition: { staggerChildren: 0.075 } },
}

const cardVariants = {
  resting: { opacity: 0.6, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.36, ease: 'easeOut' } },
}

function OverviewGrid({ items, steps = false }) {
  const reducedMotion = useReducedMotion()
  const Grid = steps ? m.ol : m.div
  const Card = steps ? m.li : m.a

  return (
    <Grid
      className={steps ? 'overview-steps' : 'overview-tools'}
      role={steps ? 'list' : undefined}
      variants={groupVariants}
      initial={reducedMotion ? false : 'resting'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
    >
      {items.map((item, index) => (
        <Card
          className="overview-card"
          key={item.title}
          id={item.id ?? `step-${index + 1}`}
          href={item.href}
          variants={cardVariants}
          whileHover={reducedMotion ? undefined : { y: -4 }}
          whileTap={steps || reducedMotion ? undefined : { scale: 0.985 }}
          transition={{ type: 'spring', stiffness: 350, damping: 26 }}
        >
          <span className="overview-icon" aria-hidden="true">
            <item.icon size={26} strokeWidth={1.8} />
          </span>
          {steps ? (
            <span className="overview-number" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
          ) : (
            <ArrowUpRight className="overview-arrow" size={22} aria-hidden="true" />
          )}
          <div className="overview-copy">
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
        </Card>
      ))}
    </Grid>
  )
}

export default function LandingPage() {
  const [loaded, setLoaded] = useState(() => {
    const returning =
      document.referrer.startsWith(location.origin + '/') &&
      performance.getEntriesByType('navigation')[0]?.type !== 'reload'
    return (
      Boolean(location.hash) || returning || matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  })

  // Let the intro paint before rendering the page behind it.
  const showPage = useDeferredValue(true, loaded)

  return (
    <>
      {!loaded && <Preloader onDone={setLoaded} />}
      {(showPage || loaded) && <Homepage />}
    </>
  )
}

function Homepage() {
  return (
    <PublicLayout>
      <Hero />
      <FeatureCarousel />
      <LazyMotion features={loadMotion} strict>
        <div className="home-overview">
          <section className="home-screen" id="how-it-works" aria-labelledby="steps-heading">
            <div className="container">
              <h2 id="steps-heading">
                Get started in <span>3 steps</span>
              </h2>
              <OverviewGrid items={steps} steps />
            </div>
          </section>
          <section className="home-screen tools-section" id="stats" aria-labelledby="tools-heading">
            <div className="container">
              <h2 id="tools-heading">
                Your fitness <span>tools</span>
              </h2>
              <OverviewGrid items={tools} />
            </div>
          </section>
        </div>
      </LazyMotion>
    </PublicLayout>
  )
}
