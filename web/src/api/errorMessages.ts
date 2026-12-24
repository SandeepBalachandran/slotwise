import type { ApiError } from './client'

// User-facing wording comes from the acceptance criteria, so tests and docs agree.
const MESSAGES: Partial<Record<ApiError['code'], string>> = {
  START_IN_PAST: 'Start time must be in the future', // AC-01.2
  CAPACITY_TOO_LOW: 'Capacity must be at least 1', // AC-01.3
  ALREADY_BOOKED: 'You are already booked for this event', // AC-02.2
  EVENT_STARTED: 'This event has already started', // AC-02.3
  CANCELLATION_CLOSED:
    'Cancellations are closed for this event. Please contact the organiser.', // AC-04.3
  EVENT_NOT_STARTED: 'Attendance can be marked once the event has started', // AC-07.2
  RATE_LIMITED: 'Too many attempts. Please wait a minute and try again.',
  NETWORK_ERROR: 'Could not reach SlotWise. Check your connection and try again.',
}

export function messageFor(error: Pick<ApiError, 'code' | 'message'>): string {
  return MESSAGES[error.code] ?? error.message
}
