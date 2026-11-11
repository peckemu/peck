import { inject, injectable } from '@needle-di/core'
import { DenRepository } from '@peck/database'
import { DenRules, RoomManager } from '@peck/game'
import { DenEmptyIncoming, DenEmptyOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { ClientManager } from '../../../clients/manager/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Empties the player's den
 * @class
 */
@injectable()
@signedIn
export class DenEmptyHandler {
  /**
   * Saves dens
   */
  private readonly dens = inject<DenRepository>(DenRepository)

  /**
   * Every room and its instances
   */
  private readonly rooms = inject<RoomManager>(RoomManager)

  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Puts every placed item back in the drawer
   * @param session who sent it
   * @param packet the den to clear
   */
  @Guards.limit(3, 5_000)
  @on<DenEmptyIncoming>(DenEmptyIncoming)
  public async empty(
    session: Session<GameClient>,
    packet: DenEmptyIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    DenRules.clear(player)
    await this.dens.empty(player.gameId)

    await client.send<DenEmptyOutgoing>(
      DenEmptyOutgoing.of({ room: packet.room }),
    )

    const den = this.rooms.instancesOf(`den${player.username}`)[0]
    if (!den) return

    await this.sessions.broadcast<DenEmptyOutgoing>(
      den.id,
      DenEmptyOutgoing.of({ room: den.id }),
      client,
    )
  }
}
