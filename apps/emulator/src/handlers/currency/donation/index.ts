import { inject, injectable } from '@needle-di/core'
import { ShopRepository } from '@peck/database'
import {
  CurrencyOutgoing,
  GemDonationIncoming,
  GemDonationOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * The gems currency
 */
const GEMS = 0

/**
 * Donates gems
 * @class
 */
@injectable()
@signedIn
export class GemDonationHandler {
  /**
   * Pays for things
   */
  private readonly shops = inject<ShopRepository>(ShopRepository)

  /**
   * Takes the donation
   * @param session who sent it
   * @param packet how many gems
   */
  @Guards.limit(5, 5_000)
  @on<GemDonationIncoming>(GemDonationIncoming)
  public async donate(
    session: Session<GameClient>,
    packet: GemDonationIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const refusal = this.refusal(packet.amount)
    if (refusal !== null) {
      client.log.info({ amount: packet.amount, refusal }, 'donation refused')
      return client.send<GemDonationOutgoing>(
        GemDonationOutgoing.refused(packet.room),
      )
    }

    const gems = await this.shops.donate(player.gameId, packet.amount)
    if (gems === null) {
      client.log.info({ amount: packet.amount }, 'donation not paid for')
      return client.send<GemDonationOutgoing>(
        GemDonationOutgoing.refused(packet.room),
      )
    }

    player.wallet.set('gems', gems)

    await client.send<GemDonationOutgoing>(
      GemDonationOutgoing.donated(packet.room),
    )
    await client.send<CurrencyOutgoing>(
      CurrencyOutgoing.of({
        room: -1,
        currency: GEMS,
        balance: gems,
        reason: 0,
      }),
    )
  }

  /**
   * Finds why a donation can't be made
   * @param amount The gems
   * @returns The reason, or null
   */
  private refusal(amount: number): string | null {
    if (!Number.isSafeInteger(amount)) return 'bad amount'
    if (amount <= 0) return 'nothing given'

    return null
  }
}
