import { useEffect, useRef, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { localDay } from './lib/workoutActivity'

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const monthLabel = new Intl.DateTimeFormat('en', { month: 'short' })
const dateLabel = new Intl.DateTimeFormat('en', { dateStyle: 'medium' })

function CalendarRow({ year, start, months, days, today }) {
  const first = new Date(year, start, 1)
  const last = new Date(year, start + months, 0)
  const cells = []
  const labels = []
  let position = first.getDay()
  for (const date = new Date(first); date <= last; date.setDate(date.getDate() + 1)) {
    const key = localDay(date)
    const column = Math.floor(position / 7) + 2
    if (date.getDate() === 1) {
      labels.push(
        <span key={key} style={{ gridColumn: column, gridRow: 1 }}>
          {monthLabel.format(date)}
        </span>,
      )
    }
    const status = key > today ? 'future' : days.has(key) ? 'completed' : 'unlogged'
    const label = `${dateLabel.format(date)} · ${status === 'completed' ? 'Workout recorded' : status === 'future' ? 'Upcoming' : 'No workout recorded'}`
    cells.push(
      <span
        key={key}
        role="img"
        title={label}
        aria-label={label}
        aria-current={key === today ? 'date' : undefined}
        className={`workout-day ${status}`}
        style={{ gridColumn: column, gridRow: date.getDay() + 2 }}
      />,
    )
    position++
  }

  return (
    <div className="workout-row" style={{ '--weeks': Math.ceil(position / 7) }}>
      {labels}
      {[1, 3, 5].map((index) => (
        <span key={index} style={{ gridColumn: 1, gridRow: index + 2 }}>
          {weekdays[index]}
        </span>
      ))}
      {cells}
    </div>
  )
}

export default function WorkoutCalendar({ days, today }) {
  const calendar = useRef(null)
  const [months, setMonths] = useState(12)
  const [selectedYear, setSelectedYear] = useState(null)
  const year = selectedYear ?? today.getFullYear()
  const years = new Set([today.getFullYear()])
  const date = localDay(today)
  let total = 0
  for (const day of days) {
    if (day > date) continue
    const workoutYear = Number(day.slice(0, 4))
    years.add(workoutYear)
    if (workoutYear === year) total++
  }

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      setMonths(width < 425 ? 3 : width < 790 ? 6 : 12)
    })
    observer.observe(calendar.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="cn-card workout-calendar" aria-labelledby="workout-heading" ref={calendar}>
      <header>
        <h2 id="workout-heading" className="cn-h2">
          <CalendarDays size={20} /> Workout activity
        </h2>
        {years.size > 1 ? (
          <select
            aria-label="Workout year"
            value={year}
            onChange={(event) => setSelectedYear(Number(event.target.value))}
          >
            {[...years]
              .sort((a, b) => b - a)
              .map((value) => (
                <option key={value}>{value}</option>
              ))}
          </select>
        ) : (
          <strong>{year}</strong>
        )}
      </header>
      <p aria-live="polite">
        <strong>{total}</strong> workout {total === 1 ? 'day' : 'days'} in {year}
      </p>
      {Array.from({ length: 12 / months }, (_, index) => (
        <CalendarRow
          key={index}
          year={year}
          start={index * months}
          months={months}
          days={days}
          today={date}
        />
      ))}
      <footer>
        <span>Tracked on this browser</span>
        <span>
          <i className="workout-day" /> No workout
        </span>
        <span>
          <i className="workout-day completed" /> Workout
        </span>
      </footer>
    </section>
  )
}
