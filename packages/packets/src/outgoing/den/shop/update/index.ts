import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../../headers/index.ts'

/**
 * Whether a den shop stand changed
 * @class
 */
export class DenShopUpdateOutgoing extends SmartFox.xt(Outgoing.DenShopUpdate, {
  /**
   * Whether it changed
   */
  status: Field.int32(),
  /**
   * The stand's state afterwards, or null
   */
  state: Field.default(Field.optional(Field.int32()), null),
}) {
  /**
   * Says the stand changed
   * @param room The target room
   * @param state The stand's state afterwards
   * @returns The packet
   */
  public static updated(room: number, state: number): DenShopUpdateOutgoing {
    return DenShopUpdateOutgoing.of({
      room,
      status: 1,
      state,
    })
  }

  /**
   * Says the stand didn't change
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): DenShopUpdateOutgoing {
    return DenShopUpdateOutgoing.of({
      room,
      status: 0,
    })
  }
}
