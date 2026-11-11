import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether an animal was removed
 * @class
 */
export class AvatarRemoveOutgoing extends SmartFox.xt(Outgoing.AvatarRemove, {
  /**
   * Whether it was
   */
  success: Field.int32(),
  /**
   * The player's gems now
   */
  gems: Field.int32(),
}) {
  /**
   * Says the animal was removed
   * @param room The room
   * @param gems The player's gems now
   * @returns The packet
   */
  public static removed(room: number, gems: number): AvatarRemoveOutgoing {
    return AvatarRemoveOutgoing.of({
      room,
      success: 1,
      gems,
    })
  }

  /**
   * Says it wasn't
   * @param room The room
   * @param gems The player's gems
   * @returns The packet
   */
  public static refused(room: number, gems: number): AvatarRemoveOutgoing {
    return AvatarRemoveOutgoing.of({
      room,
      success: 0,
      gems,
    })
  }
}
