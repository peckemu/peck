import { type PartyEvent } from '../services/index.ts'

/**
 * A party on the events list
 */
export type EventView = {
  /**
   * Schedule id and start together
   */
  readonly id: string

  /**
   * Party's display name
   */
  readonly name: string

  /**
   * When it starts
   */
  readonly startsAt: string

  /**
   * When it ends
   */
  readonly endsAt: string

  /**
   * Happening right now
   */
  readonly live: boolean

  /**
   * Only members can come
   */
  readonly membersOnly: boolean
}

/**
 * Shapes an event for a response
 * @param event one time a party is on
 */
export const eventView = (event: PartyEvent): EventView => ({
  id: `${String(event.scheduleId)}-${String(event.start)}`,
  name: event.name,
  startsAt: new Date(event.start).toISOString(),
  endsAt: new Date(event.end).toISOString(),
  live: event.live,
  membersOnly: event.membersOnly,
})
