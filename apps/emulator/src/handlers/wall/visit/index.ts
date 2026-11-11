import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { WallRepository } from '@peck/database'
import { WallVisitIncoming, WallVisitOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Counts a visit to someone's wall
 * @class
 */
@injectable()
@signedIn
export class WallVisitHandler {
  /**
   * Keeps walls
   */
  private readonly walls = inject<WallRepository>(WallRepository)

  /**
   * Counts the visit
   * @param session the visitor
   * @param packet the wall they saw
   */
  @Guards.limit(5, 5_000)
  @on<WallVisitIncoming>(WallVisitIncoming)
  public async visit(
    session: Session<GameClient>,
    packet: WallVisitIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const owner = await this.walls.owner(packet.userName)
    const access = owner
      ? await this.walls.access(player.gameId, owner.gameId)
      : null
    const counted =
      !!owner && owner.gameId !== player.gameId && access?.read === true

    if (counted) await this.walls.visit(owner.gameId)

    session.send(
      WallVisitOutgoing.of({
        room: packet.room,
        result: counted ? 1 : 0,
      }),
    )
  }
}
