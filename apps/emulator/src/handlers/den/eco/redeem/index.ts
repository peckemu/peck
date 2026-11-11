import { inject, injectable } from '@needle-di/core'
import { EcoRepository } from '@peck/database'
import { ECO_CREDIT_SECONDS, EcoRules } from '@peck/game'
import {
  CurrencyOutgoing,
  DenEcoRedeemIncoming,
  DenEcoRedeemOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { CURRENCIES } from '@peck/shared'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { GameClient } from '../../../../clients/client/index.ts'

/**
 * The eco credits currency
 */
const ECO_CREDITS = CURRENCIES.indexOf('ecoCredits')

/**
 * Redeems the den's eco credits
 * @class
 */
@injectable()
@signedIn
export class DenEcoRedeemHandler {
  /**
   * Keeps den eco systems
   */
  private readonly eco = inject<EcoRepository>(EcoRepository)

  /**
   * How a den's eco system works
   */
  private readonly rules = inject<EcoRules>(EcoRules)

  /**
   * Redeems the eco credits
   * @param session who sent it
   * @param packet the prize to claim
   */
  @Guards.limit(5, 5_000)
  @on<DenEcoRedeemIncoming>(DenEcoRedeemIncoming)
  public async redeem(
    session: Session<GameClient>,
    packet: DenEcoRedeemIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const now = new Date()

    const generating = this.rules.power(player.denItems).generation > 0
    const stored = await this.eco.meter(player.gameId)
    const meter = stored ? EcoRules.accrue(stored, generating, now) : null

    const balance =
      meter && meter.unredeemed > 0
        ? await this.eco.redeem(
            player.gameId,
            meter.unredeemed,
            generating ? now : null,
          )
        : null

    if (balance === null) {
      if (meter) await this.eco.keep(player.gameId, meter)
      client.log.info('eco redeem refused')
      return client.send<DenEcoRedeemOutgoing>(
        DenEcoRedeemOutgoing.refused(packet.room),
      )
    }

    player.wallet.set('ecoCredits', balance)
    await client.send<CurrencyOutgoing>(
      CurrencyOutgoing.of({
        room: -1,
        currency: ECO_CREDITS,
        balance,
        reason: 0,
      }),
    )
    await client.send<DenEcoRedeemOutgoing>(
      DenEcoRedeemOutgoing.redeemed(
        packet.room,
        generating ? ECO_CREDIT_SECONDS : 0,
      ),
    )
  }
}
