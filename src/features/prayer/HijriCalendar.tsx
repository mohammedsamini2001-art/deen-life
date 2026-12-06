import { useMemo, useState } from 'react'

const STORAGE_KEY = 'deen-life-hijri-day-correction-v1'

type HijriDay = {
  date: Date
  day: string
  key: string
}

function readCorrection(): number {
  try {
    const value = Number(localStorage.getItem(STORAGE_KEY) ?? '0')
    return Number.isInteger(value) && value >= -2 && value <= 2 ? value : 0
  } catch {
    return 0
  }
}

function shiftDate(date: Date, amount: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

function dateParts(date: Date) {
  const formatter = new Intl.DateTimeFormat(
    'en-u-ca-islamic-umalqura',
    { day: 'numeric', month: 'long', year: 'numeric' },
  )

  const parts = formatter.formatToParts(date)
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? ''

  return {
    day: get('day'),
    month: get('month'),
    year: get('year'),
  }
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

export default function HijriCalendar() {
  const [correction, setCorrection] = useState(readCorrection)
  const [viewDate, setViewDate] = useState(() =>
    shiftDate(new Date(), readCorrection()),
  )

  const today = shiftDate(new Date(), correction)
  const todayParts = dateParts(today)
  const monthId = `${dateParts(viewDate).month}-${dateParts(viewDate).year}`

  const monthDays = useMemo<HijriDay[]>(() => {
    const result: HijriDay[] = []

    for (let offset = -35; offset <= 35; offset += 1) {
      const date = shiftDate(viewDate, offset)
      const parts = dateParts(date)

      if (`${parts.month}-${parts.year}` === monthId) {
        result.push({
          date,
          day: parts.day,
          key: dateKey(date),
        })
      }
    }

    return result
  }, [viewDate, monthId])

  const monthTitle = useMemo(() => {
    const parts = dateParts(viewDate)
    return `${parts.month} ${parts.year} AH`
  }, [viewDate])

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const leadingDays = monthDays[0]?.date.getDay() ?? 0

  function changeMonth(direction: -1 | 1) {
    if (!monthDays.length) return

    const boundary =
      direction === 1
        ? monthDays[monthDays.length - 1].date
        : monthDays[0].date

    setViewDate(shiftDate(boundary, direction))
  }

  function updateCorrection(value: number) {
    setCorrection(value)

    try {
      localStorage.setItem(STORAGE_KEY, String(value))
    } catch {
      // The calendar remains usable if browser storage is unavailable.
    }

    setViewDate(shiftDate(new Date(), value))
  }

  return (
    <section className="card hijri-calendar-card">
      <div className="section-heading hijri-calendar-heading">
        <div>
          <span className="eyebrow">ISLAMIC CALENDAR</span>
          <h3>{monthTitle}</h3>
        </div>

        <div className="hijri-calendar-navigation">
          <button
            className="secondary"
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Previous Hijri month"
          >
            ‹
          </button>
          <button
            className="secondary"
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Next Hijri month"
          >
            ›
          </button>
        </div>
      </div>

      <div className="hijri-today">
        <span>Today</span>
        <strong>
          {todayParts.day} {todayParts.month} {todayParts.year} AH
        </strong>
      </div>

      <div className="hijri-calendar-grid" role="grid" aria-label={monthTitle}>
        {weekdays.map((day) => (
          <div className="hijri-weekday" key={day} role="columnheader">
            {day}
          </div>
        ))}

        {Array.from({ length: leadingDays }, (_, index) => (
          <div className="hijri-calendar-empty" key={`empty-${index}`} />
        ))}

        {monthDays.map((day) => {
          const isToday = day.key === dateKey(today)

          return (
            <div
              className={`hijri-calendar-day${isToday ? ' is-today' : ''}`}
              key={day.key}
              role="gridcell"
              aria-current={isToday ? 'date' : undefined}
            >
              <strong>{day.day}</strong>
              <small>
                {new Intl.DateTimeFormat(undefined, {
                  day: 'numeric',
                  month: 'short',
                }).format(day.date)}
              </small>
            </div>
          )
        })}
      </div>

      <div className="hijri-correction">
        <label htmlFor="hijri-day-correction">Date adjustment</label>
        <select
          id="hijri-day-correction"
          value={correction}
          onChange={(event) => updateCorrection(Number(event.target.value))}
        >
          <option value={-2}>−2 days</option>
          <option value={-1}>−1 day</option>
          <option value={0}>No adjustment</option>
          <option value={1}>+1 day</option>
          <option value={2}>+2 days</option>
        </select>
      </div>

      <p className="hijri-calendar-note">
        Dates use the Umm al-Qura calculated calendar. Local moon-sighting
        announcements may differ. Adjust the date if needed.
      </p>
    </section>
  )
}
