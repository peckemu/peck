import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { UploadTokens } from '@peck/cluster'
import { type Match, Minigames, type Seat } from '@peck/game'
import { MinigameMessageIncoming, MinigameTokenOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { MinigameTables } from '../tables/index.ts'

/**
 * An upload token request
 */
const UPLOAD_TOKEN = 'gmtkn'

/**
 * A game ready to start
 */
const READY = 'ready'

/**
 * Answers a minigame's own messages
 * @class
 */
@injectable()
@signedIn
export class MinigameMessageHandler {
  /**
   * Upload tokens
   */
  private readonly tokens = inject<UploadTokens>(UploadTokens)

  /**
   * The minigame players
   */
  private readonly minigames = inject<Minigames>(Minigames)

  /**
   * Seats players at games
   */
  private readonly tables = inject<MinigameTables>(MinigameTables)

  /**
   * Answers the game
   * @param session who sent it
   * @param packet what the game says
   */
  @Guards.limit(60, 10_000)
  @on<MinigameMessageIncoming>(MinigameMessageIncoming)
  public async relay(
    session: Session<GameClient>,
    packet: MinigameMessageIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const [command] = packet.data

    if (command === UPLOAD_TOKEN) {
      const token = await this.tokens.issue(player.gameId)
      return client.send<MinigameTokenOutgoing>(
        MinigameTokenOutgoing.of({
          room: packet.room,
          issued: true,
          token,
        }),
      )
    }

    const seat = this.minigames.of(player.gameId)
    const match = seat?.table.match ?? null
    const index = match?.seatOf(player.id) ?? null
    if (!seat || !match || index === null) return
    if (this.refusal(packet, seat, match) !== null) return

    if (command !== READY) {
      return this.tables.referee(
        seat.table,
        match.referee.message(index, packet.data),
      )
    }

    if (match.ready(index) && seat.table.players.length === 2) {
      await this.tables.referee(seat.table, match.referee.ready())
    }
  }

  /**
   * Finds why the message is not for the match
   * @param packet The packet
   * @param seat The player's seat
   * @param match The match
   * @returns The reason, or null
   */
  private refusal(
    packet: MinigameMessageIncoming,
    seat: Seat,
    match: Match,
  ): string | null {
    if (seat.gameDefId !== packet.gameDefId) return 'another game'
    if (match.abandoned) return 'over'

    return null
  }
}
