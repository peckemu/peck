import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether another animal slot was bought
 * @class
 */
export class AvatarSlotOutgoing extends SmartFox.xt(Outgoing.AvatarSlot, {
  /**
   * Whether it was
   */
  success: Field.int32(),
}) {
  /**
   * Says the slot was bought
   * @param room The room
   * @returns The packet
   */
  public static bought(room: number): AvatarSlotOutgoing {
    return AvatarSlotOutgoing.of({
      room,
      success: 1,
    })
  }

  /**
   * Says it wasn't
   * @param room The room
   * @returns The packet
   */
  public static refused(room: number): AvatarSlotOutgoing {
    return AvatarSlotOutgoing.of({
      room,
      success: 0,
    })
  }
}
