import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { ReferralRepository } from '@peck/database'
import { ReferralListIncoming, ReferralListOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { AccountType } from '@peck/shared'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * The largest page
 */
const MOST = 50

/**
 * Sends a page of the player's referrals
 * @class
 */
@injectable()
@signedIn
export class ReferralListHandler {
  /**
   * Keeps who referred whom
   */
  private readonly referrals = inject<ReferralRepository>(ReferralRepository)

  /**
   * Sends the page
   * @param session who asked
   * @param packet the page they want
   */
  @Guards.limit(10, 10_000)
  @on<ReferralListIncoming>(ReferralListIncoming)
  public async list(
    session: Session<GameClient>,
    packet: ReferralListIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const refusal = this.refusal(packet)
    if (refusal !== null) {
      client.log.info({ refusal }, 'referrals refused')
      return client.send<ReferralListOutgoing>(
        ReferralListOutgoing.refused(packet.room),
      )
    }

    const referred = await this.referrals.referred(
      player.gameId,
      packet.size,
      (packet.page - 1) * packet.size,
    )
    const entries = referred.map((each) => ({
      username: each.username,
      nameBarData: each.nameBarData,
      member: each.accountType >= AccountType.Member,
    }))

    await client.send<ReferralListOutgoing>(
      ReferralListOutgoing.of({ room: packet.room, referrals: entries }),
    )
  }

  /**
   * Finds why a page can't be sent
   * @param packet The packet
   * @returns The reason, or null
   */
  private refusal(packet: ReferralListIncoming): string | null {
    if (packet.page < 1) return 'bad page'
    if (packet.size < 1 || packet.size > MOST) return 'bad size'
    if (!Number.isSafeInteger((packet.page - 1) * packet.size)) {
      return 'bad page'
    }

    return null
  }
}
