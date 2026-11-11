import { inject, injectable } from '@needle-di/core'
import { DefinitionRepository } from '@peck/database'
import { PartyCalendar } from '@peck/game'

/**
 * One time a scheduled party is on
 */
export type PartyEvent = {
  /**
   * Schedule row it came from
   */
  readonly scheduleId: number

  /**
   * Party's display name
   */
  readonly name: string

  /**
   * When it starts
   */
  readonly start: number

  /**
   * When it ends
   */
  readonly end: number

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
 * Works out the parties coming up
 * @class
 */
@injectable()
export class EventService {
  /**
   * Party names and times
   */
  private readonly definitions =
    inject<DefinitionRepository>(DefinitionRepository)

  /**
   * Lists the parties on now and next, live ones first
   * @param limit most events to return
   * @param now time to look from
   */
  public async upcoming(limit: number, now: number): Promise<PartyEvent[]> {
    const [schedule, parties] = await Promise.all([
      this.definitions.schedule(),
      this.definitions.parties(),
    ])

    const names = new Map<number, string>(
      parties.flatMap((party): [number, string][] => {
        const name = party.name?.trim()

        return name ? [[party.defId, name]] : []
      }),
    )

    const events = schedule.flatMap((entry): PartyEvent[] => {
      const occurrence = PartyCalendar.upcoming(entry, now)
      if (!occurrence) return []

      return [
        {
          scheduleId: entry.id,
          name:
            names.get(entry.partyDefId) ?? `Party ${String(entry.partyDefId)}`,
          start: occurrence.start,
          end: occurrence.end,
          live: occurrence.start <= now,
          membersOnly: entry.membersOnly,
        },
      ]
    })

    return events
      .sort(
        (left, right) =>
          Number(right.live) - Number(left.live) || left.start - right.start,
      )
      .slice(0, limit)
  }
}
