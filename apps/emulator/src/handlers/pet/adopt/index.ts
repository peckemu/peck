import { injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import {
  AdoptAPetCountIncoming,
  AdoptAPetCountOutgoing,
  AdoptAPetsIncoming,
  AdoptAPetsOutgoing,
  AdoptAPetsSeenIncoming,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Lists a player's adopt a pet cards
 * @class
 */
@injectable()
@signedIn
export class AdoptAPetsHandler {
  /**
   * Sends an empty list
   * @param session who opened the adoption page
   * @param packet the room the list goes to
   */
  @on<AdoptAPetsIncoming>(AdoptAPetsIncoming)
  public async list(
    session: Session<GameClient>,
    packet: AdoptAPetsIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    await client.send<AdoptAPetsOutgoing>(
      AdoptAPetsOutgoing.of({ room: packet.room, count: 0 }),
    )
  }
}

/**
 * Counts a player's adopt a pet cards
 * @class
 */
@injectable()
@signedIn
export class AdoptAPetCountHandler {
  /**
   * Sends no cards
   * @param session who asked
   * @param packet where the count goes
   */
  @on<AdoptAPetCountIncoming>(AdoptAPetCountIncoming)
  public async count(
    session: Session<GameClient>,
    packet: AdoptAPetCountIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    await client.send<AdoptAPetCountOutgoing>(
      AdoptAPetCountOutgoing.of({ room: packet.room, count: 0 }),
    )
  }
}

/**
 * Marks adopt a pet cards seen
 * @class
 */
@injectable()
@signedIn
export class AdoptAPetsSeenHandler {
  /**
   * Has nothing to mark
   */
  @on<AdoptAPetsSeenIncoming>(AdoptAPetsSeenIncoming)
  public seen(): void {
    return
  }
}
