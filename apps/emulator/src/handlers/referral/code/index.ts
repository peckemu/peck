import { injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { ReferralCodeIncoming, ReferralCodeOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Sends the referral code
 * @class
 */
@injectable()
@signedIn
export class ReferralCodeHandler {
  /**
   * Sends the player's code
   * @param session who asked
   * @param packet the room it came from
   */
  @Guards.limit(5, 10_000)
  @on<ReferralCodeIncoming>(ReferralCodeIncoming)
  public async code(
    session: Session<GameClient>,
    packet: ReferralCodeIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    await client.send<ReferralCodeOutgoing>(
      ReferralCodeOutgoing.of({
        room: packet.room,
        status: 1,
        code: player.uuid,
      }),
    )
  }
}
