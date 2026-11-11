import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { PetBits } from '../bits/index.ts'
import { Outgoing } from '../../headers/index.ts'

/**
 * The rebadged pet
 * @class
 */
export class PetMasteryOutgoing extends SmartFox.xt(Outgoing.PetMastery, {
  /**
   * Whether it worked
   */
  success: Field.default(Field.boolean(), true),
  /**
   * Its new look, or null
   */
  pet: Field.optional(Field.packet(PetBits)),
}) {
  /**
   * Says it didn't work
   * @param room the target room
   */
  public static failure(room: number): PetMasteryOutgoing {
    return PetMasteryOutgoing.of({
      room,
      success: false,
      pet: null,
    })
  }
}
