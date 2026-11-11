import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'
import { unsigned } from '../../unsigned/index.ts'

/**
 * A pet as the room sees it after a switch
 * @class
 */
export class SwitchedPet extends Packet.of({
  /**
   * Its look
   */
  lBits: unsigned,
  /**
   * Extra traits
   */
  uBits: unsigned,
  /**
   * Unused look bits
   */
  eBits: unsigned,
  /**
   * Its name
   */
  name: Field.string(),
  /**
   * The adoption time in seconds
   */
  createdTs: Field.int32(),
  /**
   * Its personality
   */
  personalityDefId: Field.int32(),
  /**
   * Its favourite food
   */
  favoriteFoodDefId: Field.int32(),
  /**
   * Its favourite toy
   */
  favoriteToyDefId: Field.int32(),
}) {}

/**
 * What goes out for a player with no pet
 */
const NO_PET = SwitchedPet.of({
  lBits: 0,
  uBits: 0,
  eBits: 0,
  name: '',
  createdTs: 0,
  personalityDefId: 0,
  favoriteFoodDefId: 0,
  favoriteToyDefId: 0,
})

/**
 * A player's pet, or zeros and an empty name
 */
export const switchedPet = Field.default(
  Field.transform<SwitchedPet, SwitchedPet | null>(Field.packet(SwitchedPet), {
    /**
     * The pet the client was sent
     * @param wire its look
     */
    decode: (wire: SwitchedPet): SwitchedPet | null =>
      wire.lBits === 0 && wire.name === '' ? null : wire,
    /**
     * The pet, or the empty look
     * @param pet the pet, or null
     */
    encode: (pet: SwitchedPet | null): SwitchedPet => pet ?? NO_PET,
  }),
  null,
)

/**
 * The pet a player chose
 * @class
 */
export class OwnPetSwitchOutgoing extends SmartFox.xt(Outgoing.PetSwitch, {
  /**
   * Whether it worked
   */
  success: Field.default(Field.boolean(), true),
  /**
   * The player's session id, or null
   */
  userId: Field.optional(Field.int32()),
  /**
   * The pet, 0 for none, or null
   */
  invId: Field.optional(Field.int32()),
}) {
  /**
   * Says it didn't work
   * @param room the target room
   */
  public static failure(room: number): OwnPetSwitchOutgoing {
    return OwnPetSwitchOutgoing.of({
      room,
      success: false,
      userId: null,
      invId: null,
    })
  }
}

/**
 * Someone's pet as the room sees it
 * @class
 */
export class PetSwitchOutgoing extends SmartFox.xt(Outgoing.PetSwitch, {
  /**
   * Whether it worked
   */
  success: Field.default(Field.boolean(), true),
  /**
   * The player's session id
   */
  userId: Field.int32(),
  /**
   * Their pet, or null
   */
  pet: switchedPet,
}) {}
