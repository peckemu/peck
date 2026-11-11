import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { AppearingPet } from '../../avatar/joined/index.ts'
import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a pet was adopted
 * @class
 */
export class PetCreateOutgoing extends SmartFox.xt(Outgoing.PetCreate, {
  /**
   * Whether it worked
   */
  success: Field.default(Field.boolean(), true),
  /**
   * The balance afterwards, or null
   */
  balance: Field.optional(Field.int32()),
  /**
   * Which currency the balance is in, or null
   */
  currencyType: Field.optional(Field.int32()),
  /**
   * Its place in the owner's pets, or null
   */
  invId: Field.optional(Field.int32()),
  /**
   * The new pet, or null
   */
  pet: Field.optional(Field.packet(AppearingPet)),
  /**
   * Whether it came out with the avatar, or null
   */
  broughtOut: Field.optional(Field.boolean()),
}) {
  /**
   * Says it didn't work
   * @param room the target room
   */
  public static failure(room: number): PetCreateOutgoing {
    return PetCreateOutgoing.of({
      room,
      success: false,
      balance: null,
      currencyType: null,
      invId: null,
      pet: null,
      broughtOut: null,
    })
  }
}
