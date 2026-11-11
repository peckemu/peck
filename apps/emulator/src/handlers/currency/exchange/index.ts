import { inject, injectable } from '@needle-di/core'
import { ShopRepository } from '@peck/database'
import { type Exchange, Prices, ShopStock } from '@peck/game'
import {
  CurrencyExchangeIncoming,
  CurrencyExchangeOutgoing,
  CurrencyOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { CURRENCIES, ShopListType } from '@peck/shared'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Exchanges one currency for another
 * @class
 */
@injectable()
@signedIn
export class CurrencyExchangeHandler {
  /**
   * Works out prices
   */
  private readonly prices = inject<Prices>(Prices)

  /**
   * The shop stock
   */
  private readonly stock = inject<ShopStock>(ShopStock)

  /**
   * Pays for things
   */
  private readonly shops = inject<ShopRepository>(ShopRepository)

  /**
   * Makes the exchange
   * @param session who sent it
   * @param packet what they trade
   */
  @Guards.limit(5, 5_000)
  @on<CurrencyExchangeIncoming>(CurrencyExchangeIncoming)
  public async exchange(
    session: Session<GameClient>,
    packet: CurrencyExchangeIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const exchange = this.prices.exchange(packet.defId)
    const refusal = this.refusal(packet, exchange)
    if (refusal !== null || !exchange) {
      client.log.info({ defId: packet.defId, refusal }, 'exchange refused')
      return client.send<CurrencyExchangeOutgoing>(
        CurrencyExchangeOutgoing.refused(packet.room),
      )
    }

    const balances = await this.shops.exchange(player.gameId, {
      shopId: packet.shopId,
      costs: exchange.price.costs,
      gain: exchange.gain,
    })
    if (!balances) {
      client.log.info({ defId: exchange.defId }, 'exchange not paid for')
      return client.send<CurrencyExchangeOutgoing>(
        CurrencyExchangeOutgoing.refused(packet.room),
      )
    }

    player.wallet.update(balances)

    const gained = CURRENCIES[exchange.gain.currency]
    await client.send<CurrencyExchangeOutgoing>(
      CurrencyExchangeOutgoing.exchanged(
        packet.room,
        Prices.balance(exchange.price, player.wallet),
      ),
    )
    if (!gained) return

    await client.send<CurrencyOutgoing>(
      CurrencyOutgoing.of({
        room: -1,
        currency: exchange.gain.currency,
        balance: player.wallet.balance(gained),
        reason: 0,
      }),
    )
  }

  /**
   * Finds why an exchange can't be made
   * @param packet The packet
   * @param exchange The exchange
   * @returns The reason, or null
   */
  private refusal(
    packet: CurrencyExchangeIncoming,
    exchange: Exchange | null,
  ): string | null {
    if (!exchange) return 'no such exchange'

    const sold = this.stock.sells(
      packet.shopId,
      ShopListType.CurrencyExchange,
      exchange.defId,
      0,
    )
    if (!sold) return 'not sold here'

    if (exchange.price.costs.length === 0) return 'no price'
    if (!CURRENCIES[exchange.gain.currency]) return 'unknown currency'
    if (exchange.gain.amount <= 0) return 'nothing given'

    return null
  }
}
