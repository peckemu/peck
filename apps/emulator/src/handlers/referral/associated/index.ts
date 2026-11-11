import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { ReferralRepository } from '@peck/database'
import {
  ReferralAssociatedIncoming,
  ReferralAssociatedOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Says whether the player has a referrer
 * @class
 */
@injectable()
@signedIn
export class ReferralAssociatedHandler {
  /**
   * Keeps who referred whom
   */
  private readonly referrals = inject<ReferralRepository>(ReferralRepository)

  /**
   * Looks up the player's referrer
   * @param session who asked
   * @param packet where to send the answer
   */
  @Guards.limit(5, 10_000)
  @on<ReferralAssociatedIncoming>(ReferralAssociatedIncoming)
  public async associated(
    session: Session<GameClient>,
    packet: ReferralAssociatedIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const referrer = await this.referrals.referrerOf(player.gameId)

    await client.send<ReferralAssociatedOutgoing>(
      ReferralAssociatedOutgoing.of({
        room: packet.room,
        status: referrer !== null ? 1 : 0,
      }),
    )
  }
}
