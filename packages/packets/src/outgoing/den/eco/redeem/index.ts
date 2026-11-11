import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../../headers/index.ts'

/**
 * Whether the eco credits were redeemed
 * @class
 */
export class DenEcoRedeemOutgoing extends SmartFox.xt(Outgoing.DenEcoRedeem, {
  /**
   * Whether they were redeemed
   */
  redeemed: Field.boolean(),
  /**
   * Seconds to the next eco credit
   */
  secondsUntilNextEcoCredit: Field.default(Field.optional(Field.int32()), null),
}) {
  /**
   * Says the eco credits were redeemed
   * @param room The target room
   * @param secondsUntilNextEcoCredit Seconds to the next eco credit
   * @returns The packet
   */
  public static redeemed(
    room: number,
    secondsUntilNextEcoCredit: number,
  ): DenEcoRedeemOutgoing {
    return DenEcoRedeemOutgoing.of({
      room,
      redeemed: true,
      secondsUntilNextEcoCredit,
    })
  }

  /**
   * Says the eco credits were not redeemed
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): DenEcoRedeemOutgoing {
    return DenEcoRedeemOutgoing.of({
      room,
      redeemed: false,
    })
  }
}
