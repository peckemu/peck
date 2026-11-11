import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The gems left
 * @class
 */
export class AvatarPhotoOutgoing extends SmartFox.xt(Outgoing.AvatarPhoto, {
  /**
   * The player's gems now
   */
  gems: Field.int32(),
}) {}

/**
 * Whether a photo can be paid for
 * @class
 */
export class AvatarPhotoCheckOutgoing extends SmartFox.xt(
  Outgoing.AvatarPhotoCheck,
  {
    /**
     * The player's gems, or -1
     */
    gems: Field.int32(),
  },
) {
  /**
   * Says the photo can be paid for
   * @param room The room
   * @param gems The player's gems
   * @returns The packet
   */
  public static affordable(
    room: number,
    gems: number,
  ): AvatarPhotoCheckOutgoing {
    return AvatarPhotoCheckOutgoing.of({
      room,
      gems,
    })
  }

  /**
   * Says it can't
   * @param room The room
   * @returns The packet
   */
  public static refused(room: number): AvatarPhotoCheckOutgoing {
    return AvatarPhotoCheckOutgoing.of({
      room,
      gems: -1,
    })
  }
}
