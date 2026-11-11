import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { WallTokens } from '@peck/cluster'
import { WallRepository } from '@peck/database'
import { WallTokenIncoming, WallTokenOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Gives a token for someone's wall
 * @class
 */
@injectable()
@signedIn
export class WallTokenHandler {
  /**
   * Keeps walls
   */
  private readonly walls = inject<WallRepository>(WallRepository)

  /**
   * Wall tokens
   */
  private readonly tokens = inject<WallTokens>(WallTokens)

  /**
   * Gives the wall's token
   * @param session who asked
   * @param packet the wall
   */
  @Guards.limit(10, 5_000)
  @on<WallTokenIncoming>(WallTokenIncoming)
  public async token(
    session: Session<GameClient>,
    packet: WallTokenIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const owner = await this.walls.owner(packet.userName)
    const access = owner
      ? await this.walls.access(player.gameId, owner.gameId)
      : null

    if (!owner || !access?.read) {
      return client.send<WallTokenOutgoing>(
        WallTokenOutgoing.refused(packet.room, packet.userName),
      )
    }

    const token = await this.tokens.issue({
      holderGameId: player.gameId,
      ownerGameId: owner.gameId,
    })

    await client.send<WallTokenOutgoing>(
      WallTokenOutgoing.given(packet.room, token, access.write, owner.username),
    )
  }
}
