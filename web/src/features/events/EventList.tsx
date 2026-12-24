import { useEffect, useState } from 'react'
import { ApiError, api } from '../../api/client'
import { messageFor } from '../../api/errorMessages'
import type { Event } from '../../api/types'
import { availabilityOf } from '../../domain/availability'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; events: Event[] }

const dateFormat = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
})

export function EventList() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    api
      .listEvents()
      .then((page) => {
        if (!cancelled) setState({ status: 'ready', events: page.items })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const message =
          error instanceof ApiError ? messageFor(error) : 'Something went wrong.'
        setState({ status: 'error', message })
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  function retry() {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }

  if (state.status === 'loading') {
    return <p role="status">Loading events…</p>
  }

  if (state.status === 'error') {
    return (
      <div role="alert" className="notice notice-error">
        <p>{state.message}</p>
        <button type="button" onClick={retry}>
          Try again
        </button>
      </div>
    )
  }

  if (state.events.length === 0) {
    return <p className="notice">No upcoming events yet.</p>
  }

  return (
    <ul className="event-list" aria-label="Upcoming events">
      {state.events.map((event) => {
        const availability = availabilityOf(event)
        return (
          <li key={event.id} className="event-card">
            <h2>{event.title}</h2>
            <p className="event-meta">
              <time dateTime={event.starts_at}>
                {dateFormat.format(new Date(event.starts_at))}
              </time>
              {event.location ? ` · ${event.location}` : null}
            </p>
            <p className={`badge badge-${availability.kind}`}>{availability.label}</p>
          </li>
        )
      })}
    </ul>
  )
}
