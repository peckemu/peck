import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a world item's gift was given
 * @class
 */
export class WorldItemGiftOutgoing extends SmartFox.xt(Outgoing.WorldItemGift, {
  /**
   * Whether it was
   */
  result: Field.int32(),
  /**
   * The gems or diamonds balance, or -1
   */
  balance: Field.int32(),
}) {
  /**
   * Says the gift was given
   * @param room The target room
   * @param balance The new balance, or -1
   * @returns The packet
   */
  public static given(room: number, balance: number): WorldItemGiftOutgoing {
    return WorldItemGiftOutgoing.of({
      room,
      result: 1,
      balance,
    })
  }

  /**
   * Says the gift was refused
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): WorldItemGiftOutgoing {
    return WorldItemGiftOutgoing.of({
      room,
      result: 0,
      balance: -1,
    })
  }
}
