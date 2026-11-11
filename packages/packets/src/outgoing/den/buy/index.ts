import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { BuyStatus } from '../../item/buy/index.ts'
import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a den item or den room was bought
 * @class
 */
export class DenBuyOutgoing extends SmartFox.xt(Outgoing.DenBuy, {
  /**
   * What came of it
   */
  status: Field.int32(),
  /**
   * The new balance
   */
  balance: Field.default(Field.string(), ''),
  /**
   * A field the client never reads
   */
  unused: Field.default(Field.string(), ''),
  /**
   * The balance's currency
   */
  currencyType: Field.default(Field.int32(), 0),
  /**
   * Where it went in the inventory
   */
  invIdx: Field.default(Field.int32(), 0),
}) {
  /**
   * Says it couldn't be bought
   * @param room The target room
   * @param status Why
   */
  public static refused(
    room: number,
    status: BuyStatus = BuyStatus.Refused,
  ): DenBuyOutgoing {
    return DenBuyOutgoing.of({
      room,
      status,
    })
  }
}
