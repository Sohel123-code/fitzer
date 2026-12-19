import { useEffect, useRef, useState } from 'react'
import { ScanLine, Video } from 'lucide-react'
import { CinematicLayout } from './CinematicLayout'
import { useAuth } from './useAuth'
import { recordWorkoutDay } from './lib/workoutActivity'
import {
  createTracker,
  greet,
  loadTracker,
  recommendExercise,
  stopCoach,
} from './services/poseTracker'
import './assistant.css'

export default function AssistantWeb() {
  const { user } = useAuth()
  const video = useRef(null)
  const canvas = useRef(null)
  const session = useRef(null)
  const [height, setHeight] = useState('1.75')
  const [weight, setWeight] = useState('68')
  const [exercise, setExercise] = useState('Bicep Curl')
  const [current, setCurrent] = useState(null)
  const [status, setStatus] = useState('Idle')
  const [count, setCount] = useState(0)
  const [correct, setCorrect] = useState(null)
  const [cue, setCue] = useState('')
  const running = status === 'Starting...' || status === 'Running'
  const bmi = Number(height) > 0 ? Number(weight) / Number(height) ** 2 : 0

  function release() {
    const pending = session.current
    session.current = null
    if (pending) stopCoach()
    pending?.tracker?.stop().catch(console.error)
  }

  useEffect(() => {
    window.addEventListener('pagehide', release)
    return () => {
      window.removeEventListener('pagehide', release)
      release()
    }
  }, [])

  async function start() {
    if (session.current) return
    const pending = {}
    session.current = pending
    setCount(0)
    setCorrect(null)
    setCurrent(exercise)
    setStatus('Starting...')
    setCue('')
    greet(user?.name, exercise)
    try {
      await loadTracker()
      if (session.current !== pending) return
      pending.tracker = createTracker({
        video: video.current,
        canvas: canvas.current,
        exercise,
        onPosture: setCorrect,
        onCue: setCue,
        onError: () => {
          if (session.current !== pending) return
          release()
          setStatus('Tracking paused. Press Start to retry.')
        },
        onRep: (reps) => {
          setCount(reps)
          if (reps > 0) recordWorkoutDay(user?.id)
        },
      })
      await pending.tracker.start()
      if (session.current === pending) setStatus('Running')
    } catch (error) {
      if (session.current !== pending) return
      console.error(error)
      release()
      setStatus('Camera error — allow camera and reload.')
    }
  }

  function stop() {
    release()
    setStatus('Stopped')
  }

  return (
    <CinematicLayout>
      <div className="cn-content-wide camera-assistant">
        <header className="member-intro">
          <p className="cn-kicker">AI Fitness Assistant (web)</p>
          <h1 className="cn-h1">
            Posture <span>Analysis</span>
          </h1>
          <p>Controls: press Start → allow camera → follow voice prompts.</p>
          <div className="member-art" aria-hidden="true">
            <ScanLine strokeWidth={1.35} />
          </div>
        </header>
        <div className="camera-layout">
          <section className="cn-card camera-controls">
            <h2 className="cn-h2">
              <Video size={18} /> Exercise setup
            </h2>
            <label>
              Height (m)
              <input
                className="cn-input"
                type="number"
                inputMode="decimal"
                step="0.01"
                placeholder="e.g. 1.75"
                value={height}
                onChange={(event) => setHeight(event.target.value)}
              />
            </label>
            <label>
              Weight (kg)
              <input
                className="cn-input"
                type="number"
                inputMode="decimal"
                step="0.1"
                placeholder="e.g. 68"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
              />
            </label>
            <label>
              Exercise
              <select
                className="cn-input"
                value={exercise}
                disabled={running}
                onChange={(event) => setExercise(event.target.value)}
              >
                {['Bicep Curl', 'Squats', 'Plank', 'Yoga'].map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <div className="camera-actions">
              <button className="cn-btn" disabled={running} onClick={start}>
                Start Exercise
              </button>
              <button className="cn-btn-ghost" disabled={!running} onClick={stop}>
                Stop
              </button>
            </div>
            <p role="status">Status: {running && cue ? cue : status}</p>
            <p>Recommended: {current ? recommendExercise(bmi).join(', ') : '—'}</p>
          </section>
          <div className="cn-card camera-session">
            <div className="camera-preview">
              {!running && <Video className="camera-idle" aria-hidden="true" />}
              <video ref={video} playsInline muted />
              <canvas ref={canvas} />
            </div>
            <dl className="camera-stats">
              <div>
                <dt>Exercise</dt>
                <dd>{current || '—'}</dd>
              </div>
              <div>
                <dt>BMI</dt>
                <dd>{current ? bmi.toFixed(1) : '—'}</dd>
              </div>
              <div>
                <dt>Count</dt>
                <dd>{count}</dd>
              </div>
              <div>
                <dt>Posture</dt>
                <dd>{correct === null ? '—' : correct ? '✅ Correct' : '❌ Adjust'}</dd>
              </div>
            </dl>
          </div>
        </div>
        <footer>Built with MediaPipe + Web Speech API</footer>
      </div>
    </CinematicLayout>
  )
}
