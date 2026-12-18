import { useEffect, useRef, useState } from 'react'
import { Clock, Flame, MessageCircle, Send, X, Zap } from 'lucide-react'
import PublicLayout from './PublicLayout'
import './dashboard.css'

const workouts = [
  { image: 'hiit', name: 'HIIT', duration: '30 min', effort: 'High' },
  { image: 'strength', name: 'Strength', duration: '45 min', effort: 'Medium' },
  { image: 'yoga', name: 'Yoga', duration: '60 min', effort: 'Low' },
  { image: 'cardio', name: 'Cardio', duration: '40 min', effort: 'Medium' },
  { image: 'pilates', name: 'Pilates', duration: '50 min', effort: 'Low' },
  { image: 'crossfit', name: 'CrossFit', duration: '35 min', effort: 'High' },
]

const plans = [
  {
    image: 'balanced',
    name: 'Balanced Boost',
    description:
      'A well-rounded meal plan with the perfect mix of proteins, carbs, and fats to keep you energized throughout the day.',
  },
  {
    image: 'keto',
    name: 'Keto Cut',
    description:
      'Low-carb, high-fat diet designed to put your body into ketosis for efficient fat burning and rapid weight loss.',
  },
  {
    image: 'vegan',
    name: 'Vegan Vitality',
    description:
      'Plant-based nutrition plan packed with all the essential nutrients to support your fitness goals and overall health.',
  },
  {
    image: 'paleo',
    name: 'Paleo Power',
    description:
      'Eat like our ancestors with whole foods, lean proteins, and natural fats to optimize your performance and recovery.',
  },
  {
    image: 'muscle',
    name: 'Muscle Builder',
    description:
      'High-protein meal plan designed to support muscle growth and recovery with optimal macro distribution.',
  },
  {
    image: 'athlete',
    name: "Athlete's Edge",
    description:
      'Performance-focused nutrition plan with strategic carb loading and recovery protocols for serious athletes.',
  },
]

const metrics = [
  { label: 'Workout Streak', period: 'This Week', value: 7, icon: Zap },
  { label: 'Calories Burned', period: 'Today', value: 520, icon: Flame },
  { label: 'Active Minutes', period: 'Today', value: 45, icon: Clock },
]

function Progress() {
  const [fraction, setFraction] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFraction(1)
      return
    }
    const start = performance.now()
    let frame
    function tick(time) {
      const progress = Math.max(0, Math.min(1, (time - start) / 1200))
      setFraction(progress)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <div className="dashboard-grid">
      {metrics.map((item) => (
        <article key={item.label}>
          <item.icon aria-hidden="true" />
          <small>{item.period}</small>
          <strong>{Math.round(item.value * fraction)}</strong>
          <p>{item.label}</p>
        </article>
      ))}
    </div>
  )
}

function reply(message) {
  let response = 'Thanks for your message! '
  if (message.toLowerCase().includes('workout')) {
    response +=
      'I recommend checking out our exercise section for a variety of workouts tailored to your fitness level.'
  } else if (
    message.toLowerCase().includes('diet') ||
    message.toLowerCase().includes('nutrition')
  ) {
    response +=
      'Our diet plans section offers various nutrition plans to support your fitness goals.'
  } else if (message.toLowerCase().includes('help')) {
    response +=
      "I'm here to help! You can ask me about workouts, diet plans, or general fitness advice."
  } else {
    response += "Is there anything specific about workouts or nutrition you'd like to know?"
  }

  return response
}

function DashboardChat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hi there! I'm your Fitzer assistant. How can I help you with your fitness journey today?",
    },
  ])
  const thread = useRef(null)
  const pending = useRef(new Set())
  useEffect(() => {
    const timers = pending.current
    return () => timers.forEach(clearTimeout)
  }, [])
  useEffect(() => {
    if (open) thread.current.scrollTop = thread.current.scrollHeight
  }, [messages, open])
  function send(event) {
    event.preventDefault()
    const form = event.currentTarget
    const text = new FormData(form).get('message').trim()
    if (!text) return
    form.reset()
    setMessages((previous) => [...previous, { sender: 'user', text }])
    const timer = setTimeout(() => {
      pending.current.delete(timer)
      setMessages((previous) => [...previous, { sender: 'bot', text: reply(text) }])
    }, 1000)
    pending.current.add(timer)
  }
  return (
    <aside className="dashboard-chat">
      <button
        className="btn"
        aria-label="Fitzer Assistant"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <MessageCircle />
      </button>
      {open && (
        <section>
          <header>
            <h3>Fitzer Assistant</h3>
            <button aria-label="Close chat" onClick={() => setOpen(false)}>
              <X />
            </button>
          </header>
          <div ref={thread} role="log">
            {messages.map((item, i) => (
              <p key={i} className={item.sender}>
                {item.text}
              </p>
            ))}
          </div>
          <form onSubmit={send}>
            <input name="message" placeholder="Type your message..." aria-label="Message" />
            <button className="btn" aria-label="Send">
              <Send size={18} />
            </button>
          </form>
        </section>
      )}
    </aside>
  )
}

export default function Dashboard() {
  return (
    <PublicLayout>
      <div className="container dashboard">
        <section className="section" id="home">
          <h1 className="section-title">Welcome back, Fitzer! Ready to Crush Your Goals?</h1>
          <p className="section-desc">
            Track your progress, discover new workouts, and fuel your body with the right nutrition.
          </p>
          <Progress />
          <a href="#exercises" className="btn">
            Start Your Workout
          </a>
        </section>
        <section className="section" id="exercises">
          <h2 className="section-title">Choose Your Workout</h2>
          <div className="dashboard-grid">
            {workouts.map(({ name, image, duration, effort }) => (
              <a href="/exercise.html" key={name}>
                <img
                  loading="lazy"
                  src={`https://picsum.photos/seed/${image}/400/300.jpg`}
                  alt={name}
                />
                <h3>{name}</h3>
                <div>
                  <Clock size={16} />
                  {duration} <Flame size={16} />
                  {effort}
                </div>
              </a>
            ))}
          </div>
        </section>
        <section className="section" id="diet-plans">
          <h2 className="section-title">Fuel Your Body</h2>
          <div className="dashboard-grid">
            {plans.map(({ name, image, description }) => (
              <article key={name}>
                <img
                  loading="lazy"
                  src={`https://picsum.photos/seed/${image}/400/250.jpg`}
                  alt={name}
                />
                <h3>{name}</h3>
                <p>{description}</p>
                <a className="btn" href="/diet.html">
                  View Plan
                </a>
              </article>
            ))}
          </div>
        </section>
        <DashboardChat />
      </div>
    </PublicLayout>
  )
}
