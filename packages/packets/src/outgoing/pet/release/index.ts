import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a pet was freed
 * @class
 */
export class PetReleaseOutgoing extends SmartFox.xt(Outgoing.PetRelease, {
  /**
   * Whether it worked
   */
  success: Field.default(Field.boolean(), true),
  /**
   * The freed pet, or null
   */
  invId: Field.optional(Field.int32()),
}) {
  /**
   * Says it didn't work
   * @param room the target room
   */
  public static failure(room: number): PetReleaseOutgoing {
    return PetReleaseOutgoing.of({
      room,
      success: false,
      invId: null,
    })
  }
}
