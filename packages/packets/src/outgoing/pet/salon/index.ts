import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { PetBits } from '../bits/index.ts'
import { Outgoing } from '../../headers/index.ts'

/**
 * The restyled pet
 * @class
 */
export class PetSalonOutgoing extends SmartFox.xt(Outgoing.PetSalon, {
  /**
   * Whether it worked
   */
  success: Field.default(Field.boolean(), true),
  /**
   * The gems left, or null
   */
  gems: Field.optional(Field.int32()),
  /**
   * Its new look, or null
   */
  pet: Field.optional(Field.packet(PetBits)),
}) {
  /**
   * Says it didn't work
   * @param room the target room
   */
  public static failure(room: number): PetSalonOutgoing {
    return PetSalonOutgoing.of({
      room,
      success: false,
      gems: null,
      pet: null,
    })
  }
}
