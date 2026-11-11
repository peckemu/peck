import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A player's adopt a pet cards
 * @class
 */
export class AdoptAPetsOutgoing extends SmartFox.xt(Outgoing.AdoptAPets, {
  /**
   * Whether it worked
   */
  success: Field.default(Field.boolean(), true),
  /**
   * How many cards, or null
   */
  count: Field.optional(Field.int32()),
}) {
  /**
   * Says it didn't work
   * @param room the target room
   */
  public static failure(room: number): AdoptAPetsOutgoing {
    return AdoptAPetsOutgoing.of({
      room,
      success: false,
      count: null,
    })
  }
}
