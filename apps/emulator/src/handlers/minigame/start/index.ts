import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { type Lobby, MinigameCatalogue, Minigames } from '@peck/game'
import { MinigameStartIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { MinigameTables } from '../tables/index.ts'

/**
 * Starts a waiting minigame now
 * @class
 */
@injectable()
@signedIn
export class MinigameStartHandler {
  /**
   * Every minigame
   */
  private readonly games = inject<MinigameCatalogue>(MinigameCatalogue)

  /**
   * The minigame players
   */
  private readonly minigames = inject<Minigames>(Minigames)

  /**
   * Seats players at games
   */
  private readonly tables = inject<MinigameTables>(MinigameTables)

  /**
   * Starts the waiting list's game
   * @param session who sent it
   * @param packet the lobby to start
   */
  @Guards.limit(5, 5_000)
  @on<MinigameStartIncoming>(MinigameStartIncoming)
  public async start(
    session: Session<GameClient>,
    packet: MinigameStartIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const lobby = this.minigames.lobbyOf(client.playing.gameId)

    const refusal = this.refusal(packet, lobby)
    if (refusal !== null || !lobby) {
      client.log.info({ refusal }, 'minigame start refused')
      return
    }

    await this.tables.startLobby(lobby)
  }

  /**
   * Finds why the game can't start
   * @param packet The packet
   * @param lobby The player's waiting list, or null
   * @returns The reason, or null
   */
  private refusal(
    packet: MinigameStartIncoming,
    lobby: Lobby | null,
  ): string | null {
    if (lobby?.gameDefId !== packet.gameDefId) return 'not waiting'

    const fewest = this.games.get(lobby.gameDefId)?.minPlayers ?? 1
    if (lobby.waiting.length < fewest) return 'too few'

    return null
  }
}
