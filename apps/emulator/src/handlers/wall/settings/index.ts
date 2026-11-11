import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { WallRepository } from '@peck/database'
import { WallSettingsSetIncoming, WallSettingsSetOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * The settings
 */
const SETTINGS: ReadonlySet<number> = new Set([0, 1, 2])

/**
 * Sets the player's wall access
 * @class
 */
@injectable()
@signedIn
export class WallSettingsSetHandler {
  /**
   * Keeps walls
   */
  private readonly walls = inject<WallRepository>(WallRepository)

  /**
   * Saves the setting
   * @param session the wall owner
   * @param packet the new setting
   */
  @Guards.limit(5, 5_000)
  @on<WallSettingsSetIncoming>(WallSettingsSetIncoming)
  public async settings(
    session: Session<GameClient>,
    packet: WallSettingsSetIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const valid = SETTINGS.has(packet.setting)

    if (valid) {
      await this.walls.setSettings(player.gameId, packet.setting)
      player.wallSettings = packet.setting
    }

    session.send(
      WallSettingsSetOutgoing.of({
        room: packet.room,
        result: valid ? 1 : 0,
      }),
    )
  }
}
