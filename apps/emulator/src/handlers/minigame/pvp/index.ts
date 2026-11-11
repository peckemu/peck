import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { MinigameCatalogue, Minigames } from '@peck/game'
import { MinigamePvpIncoming, MinigamePvpOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { PvpAction } from '@peck/shared'

import { GameClient } from '../../../clients/client/index.ts'
import { MinigameTables } from '../tables/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'

/**
 * Asks, accepts or turns down a two player game
 * @class
 */
@injectable()
@signedIn
export class MinigamePvpHandler {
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
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Handles the answer
   * @param session who sent it
   * @param packet who they want to play
   */
  @Guards.limit(10, 10_000)
  @on<MinigamePvpIncoming>(MinigamePvpIncoming)
  public async invite(
    session: Session<GameClient>,
    packet: MinigamePvpIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)

    const userName = packet.userName ?? ''

    if (packet.action !== PvpAction.Ask) {
      return this.tables.dropInvite(client)
    }
    if (userName === '') return this.accept(packet, client)

    await this.tables.dropInvite(client)

    const asked = this.sessions.byUsername(userName)
    const game = this.games.get(packet.gameDefId)
    const refusal = this.tables.refusal(client, asked, game)

    if (refusal !== null || !asked || !game) {
      client.log.info({ refusal }, 'game invite refused')
      return client.send<MinigamePvpOutgoing>(
        MinigamePvpOutgoing.refused(packet.gameDefId),
      )
    }

    this.minigames.invite(
      game.defId,
      client.playing.gameId,
      asked.player?.gameId ?? -1,
    )

    await asked.send<MinigamePvpOutgoing>(
      MinigamePvpOutgoing.invite(game.defId, client.playing.username, true),
    )
  }

  /**
   * Accepts an invite
   * @param packet the game they said yes to
   * @param client who said yes
   */
  private async accept(
    packet: MinigamePvpIncoming,
    client: GameClient,
  ): Promise<void> {
    const player = client.playing

    const invite = this.minigames.inviteOf(player.gameId)
    const asker = invite ? this.sessions.byPlayer(invite.from) : null
    const game = this.games.get(packet.gameDefId)
    const refusal = this.refusal(packet, client, asker)

    await this.tables.dropInvite(client, false)

    if (refusal !== null || !asker || !game) {
      client.log.info({ refusal }, 'game invite answer refused')
      return client.send<MinigamePvpOutgoing>(
        MinigamePvpOutgoing.refused(packet.gameDefId),
      )
    }

    await this.tables.match(game, asker, client)
  }

  /**
   * Finds why an invite can't be accepted
   * @param packet the game they said yes to
   * @param client who said yes
   * @param asker whoever asked, or null
   */
  private refusal(
    packet: MinigamePvpIncoming,
    client: GameClient,
    asker: GameClient | null,
  ): string | null {
    const invite = this.minigames.inviteOf(client.playing.gameId)

    if (invite?.to !== client.playing.gameId) return 'not asked'
    if (invite.gameDefId !== packet.gameDefId) return 'another game'
    if (!asker || asker.closed) return 'gone'
    if (!this.tables.free(asker) || !this.tables.free(client)) {
      return 'busy'
    }

    return null
  }
}
