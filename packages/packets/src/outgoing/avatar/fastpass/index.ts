import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether the first animal was made
 * @class
 */
export class AvatarFastPassOutgoing extends SmartFox.xt(
  Outgoing.AvatarFastPass,
  {
    /**
     * Whether it was made
     */
    success: Field.int32(),
  },
) {
  /**
   * Says the first animal was made
   * @param room The target room
   * @returns The packet
   */
  public static success(room: number): AvatarFastPassOutgoing {
    return AvatarFastPassOutgoing.of({
      room,
      success: 1,
    })
  }

  /**
   * Says the first animal was refused
   * @param room The target room
   * @returns The packet
   */
  public static failure(room: number): AvatarFastPassOutgoing {
    return AvatarFastPassOutgoing.of({
      room,
      success: 0,
    })
  }
}
