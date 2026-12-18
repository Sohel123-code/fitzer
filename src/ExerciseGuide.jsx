import { createElement } from 'react'
import {
  Activity,
  Brain,
  Clock,
  Dumbbell,
  Flame,
  Lightbulb,
  Maximize2,
  Repeat2,
  Sparkles,
  Timer,
  Wind,
} from 'lucide-react'
import { ExerciseAnimation } from './ExerciseAnimations'

const defaultSteps = [
  {
    label: 'Step 1: Stance',
    text: 'Position body into starting athletic alignment.',
  },
  {
    label: 'Step 2: Execution',
    text: 'Perform the movement in a controlled fashion.',
  },
  { label: 'Step 3: Tension', text: 'Pause at peak contraction.' },
  {
    label: 'Step 4: Return',
    text: 'Return to starting stance smoothly.',
  },
]

export default function ExerciseGuide({ exercise, video, instructions, onExpand, onStart }) {
  const steps = instructions?.steps ?? (Array.isArray(instructions) ? instructions : defaultSteps)
  const stats = [
    ['Sets & reps', `${exercise.sets} × ${exercise.reps}`, Repeat2],
    ['Rest interval', exercise.rest, Timer],
    ['Est. calories', `${exercise.calories} cal`, Flame],
    ['Duration', exercise.duration, Clock],
    ['Equipment', exercise.equipment, Dumbbell],
    ['Intensity', exercise.intensity, Activity],
  ]

  return (
    <div className="guide-grid">
      <div className="guide-demo">
        {video ? (
          <button
            className="guide-video"
            type="button"
            onClick={() => onExpand(video)}
            aria-label={`View ${exercise.name} demonstration in full screen`}
          >
            <video key={exercise.id} src={video} autoPlay loop muted playsInline />
            <span>
              Exercise demonstration <Maximize2 size={17} />
            </span>
          </button>
        ) : (
          <div className="guide-video">
            <ExerciseAnimation exerciseId={exercise.id} />
            <span>Exercise demonstration</span>
          </div>
        )}
        {onStart && (
          <button
            className="guide-start"
            type="button"
            onClick={onStart}
            aria-label={`Start AI Training for ${exercise.name}`}
          >
            <Brain size={19} /> Start AI Training
          </button>
        )}
        {exercise.aiInsight && (
          <div className="guide-note guide-insight">
            <h3>
              <Sparkles size={17} /> AI personalization
            </h3>
            <p>{exercise.aiInsight}</p>
          </div>
        )}
      </div>

      <div className="guide-details">
        <dl className="guide-stats">
          {stats.map(([label, value, Icon]) => (
            <div key={label}>
              <dt>
                {createElement(Icon, { size: 15, 'aria-hidden': true })}
                {label}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <h3>Step-by-step guide</h3>
        <ol className="guide-steps">
          {steps.map((step, index) => {
            const label = step.label?.replace(/^Step\s*\d+\s*:?\s*/i, '')
            return (
              <li key={index}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  {label && <strong>{label}</strong>}
                  <p>{step.text || step}</p>
                </div>
              </li>
            )
          })}
        </ol>
        {(instructions?.tip || instructions?.breath) && (
          <div className="guide-cues">
            {instructions.tip && (
              <div className="guide-note">
                <h3>
                  <Lightbulb size={17} /> Form tip
                </h3>
                <p>{instructions.tip}</p>
              </div>
            )}
            {instructions.breath && (
              <div className="guide-note">
                <h3>
                  <Wind size={17} /> Breathing
                </h3>
                <p>{instructions.breath}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
