import { inject, injectable } from '@needle-di/core'
import { CodeRepository } from '@peck/database'
import {
  RedeemCodeIncoming,
  RedeemCodeOutgoing,
  RedeemResult,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { RewardDelivery } from '../../../clients/rewards/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * The longest code
 */
const LONGEST = 64

/**
 * Redeems a code
 * @class
 */
@injectable()
@signedIn
export class RedeemCodeHandler {
  /**
   * Keeps gift codes
   */
  private readonly codes = inject<CodeRepository>(CodeRepository)

  /**
   * Hands rewards over
   */
  private readonly rewards = inject<RewardDelivery>(RewardDelivery)

  /**
   * Gives what the code holds
   * @param session who sent it
   * @param packet the code they typed
   */
  @Guards.limit(5, 10_000)
  @on<RedeemCodeIncoming>(RedeemCodeIncoming)
  public async redeem(
    session: Session<GameClient>,
    packet: RedeemCodeIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const refusal = this.refusal(packet.code)
    if (refusal !== null) {
      client.log.info({ refusal }, 'code refused')
      return client.send<RedeemCodeOutgoing>(
        RedeemCodeOutgoing.of({
          room: packet.room,
          result: RedeemResult.Invalid,
          details: '',
          giftsElsewhere: false,
        }),
      )
    }

    const redeemed = await this.codes.redeem(
      packet.code,
      player.accountId,
      player.gameId,
    )
    if ('refusal' in redeemed) {
      client.log.info({ refusal: redeemed.refusal }, 'code refused')
      return client.send<RedeemCodeOutgoing>(
        RedeemCodeOutgoing.of({
          room: packet.room,
          result:
            redeemed.refusal === 'unverified'
              ? RedeemResult.Unverified
              : RedeemResult.Invalid,
          details: '',
          giftsElsewhere: false,
        }),
      )
    }

    client.log.info(
      { code: CodeRepository.normal(packet.code) },
      'code redeemed',
    )

    await this.rewards.deliver(client, redeemed.granted)
    await client.send<RedeemCodeOutgoing>(
      RedeemCodeOutgoing.of({
        room: packet.room,
        result: RedeemResult.Redeemed,
        details: '',
        giftsElsewhere: false,
      }),
    )
  }

  /**
   * Finds why a code can't be tried
   * @param code The code
   * @returns The reason, or null
   */
  private refusal(code: string): string | null {
    const trimmed = code.trim()
    if (trimmed === '') return 'no code'
    if (trimmed.length > LONGEST) return 'too long'

    return null
  }
}
