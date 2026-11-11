import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { JamagramRepository } from '@peck/database'
import { JamagramPrivacyIncoming, JamagramPrivacyOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * The privacy settings
 */
const SETTINGS: ReadonlySet<number> = new Set([0, 1, 2])

/**
 * Changes the player's Jam-a-Gram privacy
 * @class
 */
@injectable()
@signedIn
export class JamagramPrivacyHandler {
  /**
   * Keeps Jam-a-Grams
   */
  private readonly jamagrams = inject<JamagramRepository>(JamagramRepository)

  /**
   * Saves the setting
   * @param session who sent it
   * @param packet who can write to them
   */
  @Guards.limit(5, 5_000)
  @on<JamagramPrivacyIncoming>(JamagramPrivacyIncoming)
  public async privacy(
    session: Session<GameClient>,
    packet: JamagramPrivacyIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const valid = SETTINGS.has(packet.setting)

    if (valid) {
      await this.jamagrams.privacy(player.gameId, packet.setting)
      player.ecardPrivacy = packet.setting
    }

    session.send(
      JamagramPrivacyOutgoing.of({
        room: packet.room,
        result: valid ? 1 : 0,
      }),
    )
  }
}
