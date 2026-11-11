import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { Minigames } from '@peck/game'
import { RoomLeaveIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { MinigameTables } from '../../minigame/tables/index.ts'

/**
 * Leaves a game inside the room
 * @class
 */
@injectable()
@signedIn
export class RoomLeaveHandler {
  /**
   * The minigame players
   */
  private readonly minigames = inject<Minigames>(Minigames)

  /**
   * Seats players at games
   */
  private readonly tables = inject<MinigameTables>(MinigameTables)

  /**
   * Takes the player from the game
   * @param session who is leaving
   * @param packet the room they left
   */
  @on<RoomLeaveIncoming>(RoomLeaveIncoming)
  public async leave(
    session: Session<GameClient>,
    packet: RoomLeaveIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const seat = this.minigames.of(client.playing.gameId)
    if (!seat?.inRoom || seat.roomId !== packet.roomId) return

    await this.tables.leave(client)
  }
}
