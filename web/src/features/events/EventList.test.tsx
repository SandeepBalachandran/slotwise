import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Event, EventPage } from '../../api/types'
import { EventList } from './EventList'

const future = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()

function event(overrides: Partial<Event>): Event {
  return {
    id: 'e1',
    title: 'Event',
    starts_at: future,
    capacity: 20,
    confirmed_count: 0,
    waitlist_count: 0,
    cancellation_cutoff_hours: 2,
    organiser: { id: 'o1', name: 'Organiser' },
    ...overrides,
  }
}

function respondWith(body: unknown, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  )
}

function page(items: Event[]): EventPage {
  return { items, page: 1, page_size: 20, total: items.length }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('EventList', () => {
  it('lists events with their availability', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        respondWith(
          page([
            event({ id: 'a', title: 'React Testing Workshop', confirmed_count: 6 }),
            event({ id: 'b', title: 'Intro to CI/CD', confirmed_count: 20, waitlist_count: 3 }),
          ]),
        ),
      ),
    )

    render(<EventList />)

    expect(await screen.findByText('React Testing Workshop')).toBeInTheDocument()
    expect(screen.getByText('6 of 20 booked')).toBeInTheDocument()
    expect(screen.getByText('Intro to CI/CD')).toBeInTheDocument()
    expect(screen.getByText('Full · 3 on waitlist')).toBeInTheDocument()
  })

  it('shows an empty state when there are no events', async () => {
    vi.stubGlobal('fetch', vi.fn(() => respondWith(page([]))))

    render(<EventList />)

    expect(await screen.findByText('No upcoming events yet.')).toBeInTheDocument()
  })

  it('shows a friendly error and recovers on retry', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockImplementationOnce(() => respondWith(page([event({ title: 'Back online' })])))
    vi.stubGlobal('fetch', fetchMock)

    render(<EventList />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not reach SlotWise. Check your connection and try again.',
    )

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('Back online')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
