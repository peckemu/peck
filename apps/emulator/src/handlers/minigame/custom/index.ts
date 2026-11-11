import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { MinigameCatalogue, type MinigameTemplate } from '@peck/game'
import { MinigameCustomPvpIncoming, MinigamePvpOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { MinigameTables } from '../tables/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'

/**
 * Joins a two player game a player hosts
 * @class
 */
@injectable()
@signedIn
export class MinigameCustomPvpHandler {
  /**
   * Every minigame
   */
  private readonly games = inject<MinigameCatalogue>(MinigameCatalogue)

  /**
   * Seats players at games
   */
  private readonly tables = inject<MinigameTables>(MinigameTables)

  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Starts the game with its host
   * @param session who sent it
   * @param packet whose game they want
   */
  @Guards.limit(10, 10_000)
  @on<MinigameCustomPvpIncoming>(MinigameCustomPvpIncoming)
  public async join(
    session: Session<GameClient>,
    packet: MinigameCustomPvpIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)

    const host = this.sessions.byUsername(packet.userName)
    const game = this.games.get(packet.gameDefId)
    const refusal = this.refusal(packet, client, host, game)

    if (refusal !== null || !host || !game) {
      client.log.info({ refusal }, 'hosted game join refused')
      return client.send<MinigamePvpOutgoing>(
        MinigamePvpOutgoing.refused(packet.gameDefId),
      )
    }

    await this.tables.dropInvite(client)
    await this.tables.dropInvite(host)
    await this.tables.match(game, host, client)
  }

  /**
   * Finds why the game can't be joined
   * @param packet whose game they want
   * @param client who wants to join
   * @param host whoever's hosting, or null
   * @param game what they're playing, or null
   */
  private refusal(
    packet: MinigameCustomPvpIncoming,
    client: GameClient,
    host: GameClient | null,
    game: MinigameTemplate | null,
  ): string | null {
    const hosted = host?.player?.hostedGame ?? null
    if (host && hosted !== packet.gameDefId) return 'not hosting it'

    return this.tables.refusal(client, host, game)
  }
}
