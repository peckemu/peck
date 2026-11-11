import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { WallRepository } from '@peck/database'
import { type Player, WallArt, type WallLook } from '@peck/game'
import { WallParametersIncoming, WallParametersOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Changes how the player's wall looks
 * @class
 */
@injectable()
@signedIn
export class WallParametersHandler {
  /**
   * Keeps walls
   */
  private readonly walls = inject<WallRepository>(WallRepository)

  /**
   * Saves the change
   * @param session the wall owner
   * @param packet the new parameters
   */
  @Guards.limit(5, 5_000)
  @on<WallParametersIncoming>(WallParametersIncoming)
  public async parameters(
    session: Session<GameClient>,
    packet: WallParametersIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const look = WallArt.read(packet.changes)
    const valid = look !== null && WallParametersHandler.hangs(player, look)

    if (valid) await this.walls.change(player.gameId, look)

    session.send(
      WallParametersOutgoing.of({
        room: packet.room,
        result: valid ? 1 : 0,
      }),
    )
  }

  /**
   * Checks the player owns the masterpieces
   * @param player The player
   * @param look The change
   * @returns Whether they are
   */
  private static hangs(player: Player, look: WallLook): boolean {
    return (look.masterpieces ?? []).every(({ iid }) => {
      const item = player.denItems.find(({ invIdx }) => invIdx === iid)

      return item?.masterpiece?.approved === true
    })
  }
}
