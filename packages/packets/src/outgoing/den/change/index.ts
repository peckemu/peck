import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The den room switched to
 * @class
 */
export class DenChangeOutgoing extends SmartFox.xt(Outgoing.DenChange, {
  /**
   * The den room's definition id, or 0
   */
  defId: Field.int32(),
  /**
   * The animal out
   */
  perUserAvId: Field.default(Field.optional(Field.int32()), null),
  /**
   * The pet out, or 0
   */
  activePetInvId: Field.default(Field.optional(Field.int32()), null),
}) {
  /**
   * Says the den room was not switched
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): DenChangeOutgoing {
    return new DenChangeOutgoing({
      room,
      defId: 0,
    })
  }
}
