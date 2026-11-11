import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether an exchange worked
 * @class
 */
export class CurrencyExchangeOutgoing extends SmartFox.xt(
  Outgoing.CurrencyExchange,
  {
    /**
     * Whether it worked
     */
    result: Field.int32(),
    /**
     * The paid currency's balance
     */
    balance: Field.string(),
  },
) {
  /**
   * Says the exchange worked
   * @param room The target room
   * @param balance The balance afterwards
   * @returns The packet
   */
  public static exchanged(
    room: number,
    balance: string,
  ): CurrencyExchangeOutgoing {
    return CurrencyExchangeOutgoing.of({ room, result: 1, balance })
  }

  /**
   * Says the exchange failed
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): CurrencyExchangeOutgoing {
    return CurrencyExchangeOutgoing.of({ room, result: 0, balance: '' })
  }
}
