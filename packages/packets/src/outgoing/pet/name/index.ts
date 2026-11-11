import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A pet was named
 * @class
 */
export class PetNameOutgoing extends SmartFox.xt(Outgoing.PetName, {
  /**
   * Whether it worked
   */
  success: Field.default(Field.boolean(), true),
  /**
   * The pet, or null
   */
  invId: Field.optional(Field.int32()),
  /**
   * What it's called now, or null
   */
  name: Field.optional(Field.string()),
}) {
  /**
   * Says it didn't work
   * @param room the target room
   */
  public static failure(room: number): PetNameOutgoing {
    return PetNameOutgoing.of({
      room,
      success: false,
      invId: null,
      name: null,
    })
  }
}
