import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'
import { unsigned } from '../../unsigned/index.ts'

/**
 * A pet as its owner's list shows it
 * @class
 */
export class ShownPet extends Packet.of({
  /**
   * Its place in the owner's pets
   */
  invId: Field.int32(),
  /**
   * The adoption time in seconds
   */
  createdTs: Field.int32(),
  /**
   * Its name
   */
  name: Field.string(),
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
   * Its mastery points
   */
  masteryCounter: Field.int32(),
  /**
   * Its personality
   */
  personalityDefId: Field.int32(),
  /**
   * Its favourite toy
   */
  favoriteToyDefId: Field.int32(),
  /**
   * Its favourite food
   */
  favoriteFoodDefId: Field.int32(),
  /**
   * The den shop listing, or 0
   */
  denStoreInvIdx: Field.int32(),
}) {}

/**
 * A player's pets
 * @class
 */
export class PetListOutgoing extends SmartFox.xt(Outgoing.PetList, {
  /**
   * Whether the player was found
   */
  found: Field.default(Field.boolean(), true),
  /**
   * Whose pets, or null
   */
  userName: Field.optional(Field.string()),
  /**
   * The pets, or null
   */
  pets: Field.optional(Field.list(Field.packet(ShownPet))),
}) {
  /**
   * Says there is no such player
   * @param room the target room
   */
  public static missing(room: number): PetListOutgoing {
    return PetListOutgoing.of({
      room,
      found: false,
      userName: null,
      pets: null,
    })
  }
}
