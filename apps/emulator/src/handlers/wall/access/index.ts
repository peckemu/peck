import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { WallRepository } from '@peck/database'
import { WallSettingsIncoming, WallSettingsOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { type GameClient } from '../../../clients/client/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'

/**
 * Sends a wall's access
 * @class
 */
@injectable()
@signedIn
export class WallSettingsHandler {
  /**
   * Keeps walls
   */
  private readonly walls = inject<WallRepository>(WallRepository)

  /**
   * The sessions
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Sends the setting
   * @param session who asked
   * @param packet whose wall
   */
  @Guards.limit(10, 5_000)
  @on<WallSettingsIncoming>(WallSettingsIncoming)
  public async access(
    session: Session<GameClient>,
    packet: WallSettingsIncoming,
  ): Promise<void> {
    const online = this.sessions.byUsername(packet.userName)?.player
    const setting = online
      ? online.wallSettings
      : (await this.walls.owner(packet.userName))?.wallSettings

    session.send(
      WallSettingsOutgoing.of({
        room: packet.room,
        setting: setting ?? 0,
      }),
    )
  }
}
