import { useEffect } from 'react'
import { BrandMark } from './Header'
import './preloader.css'

const dumbbells = [
  { delay: '0s', size: 72, color: 'var(--red)' },
  { delay: '0.16s', size: 90, color: 'var(--frost)' },
  { delay: '0.32s', size: 68, color: 'var(--gold)' },
]

export default function Preloader({ onDone }) {
  useEffect(() => {
    const finish = () => onDone(true)
    // Dismiss the intro even if the browser suppresses CSS animations.
    const fallback = setTimeout(finish, 1600)
    window.addEventListener('keydown', finish)
    window.addEventListener('wheel', finish, { passive: true })
    return () => {
      clearTimeout(fallback)
      window.removeEventListener('keydown', finish)
      window.removeEventListener('wheel', finish)
    }
  }, [onDone])

  return (
    <div
      className="preloader"
      role="status"
      aria-label="Fitzer is loading"
      onPointerDown={() => onDone(true)}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onDone(true)
      }}
    >
      <div className="preloader-title">
        <span className="brand">
          <BrandMark />
        </span>
      </div>
      <p className="preloader-tagline">Train · Fuel · Transform</p>
      <div className="preloader-stage" aria-hidden="true">
        {dumbbells.map(({ delay, size, color }) => (
          <div key={color} className="preloader-weight" style={{ animationDelay: delay }}>
            <DumbbellSVG size={size} color={color} />
          </div>
        ))}
      </div>
    </div>
  )
}

function DumbbellSVG({ size = 80, color = '#6d011a' }) {
  const s = size
  // Proportions: bar occupies middle, plates on each side
  const barW = s * 0.38
  const barH = s * 0.12
  const plateW = s * 0.18
  const outerH = s * 0.72
  const innerH = s * 0.5
  const cx = s / 2
  const cy = s / 2
  const dim = (v) => Math.round(v * 10) / 10

  return (
    <svg
      width={s}
      height={s}
      viewBox={`0 0 ${s} ${s}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
    >
      {/* Left outer plate */}
      <rect
        x={dim(cx - barW / 2 - plateW - plateW * 0.55)}
        y={dim(cy - outerH / 2)}
        width={dim(plateW * 0.55)}
        height={dim(outerH)}
        rx={dim(plateW * 0.18)}
        fill={color}
        opacity={0.9}
      />
      {/* Left inner plate */}
      <rect
        x={dim(cx - barW / 2 - plateW)}
        y={dim(cy - innerH / 2)}
        width={dim(plateW)}
        height={dim(innerH)}
        rx={dim(plateW * 0.2)}
        fill={color}
      />
      {/* Bar */}
      <rect
        x={dim(cx - barW / 2)}
        y={dim(cy - barH / 2)}
        width={dim(barW)}
        height={dim(barH)}
        rx={dim(barH / 2)}
        fill={color}
        opacity={0.7}
      />
      {/* Right inner plate */}
      <rect
        x={dim(cx + barW / 2)}
        y={dim(cy - innerH / 2)}
        width={dim(plateW)}
        height={dim(innerH)}
        rx={dim(plateW * 0.2)}
        fill={color}
      />
      {/* Right outer plate */}
      <rect
        x={dim(cx + barW / 2 + plateW)}
        y={dim(cy - outerH / 2)}
        width={dim(plateW * 0.55)}
        height={dim(outerH)}
        rx={dim(plateW * 0.18)}
        fill={color}
        opacity={0.9}
      />
    </svg>
  )
}
