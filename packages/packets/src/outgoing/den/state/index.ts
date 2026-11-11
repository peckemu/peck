import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { unsigned } from '../../unsigned/index.ts'
import { Outgoing } from '../../headers/index.ts'
import { MannequinLook } from '../mannequin/index.ts'
import { ShownMasterpiece } from '../../masterpiece/index.ts'

/**
 * A den item as visitors see it
 * @class
 */
export class PlacedDenItem extends Packet.of({
  /**
   * Its place in the owner's den items
   */
  invIdx: Field.int32(),
  /**
   * Its definition id
   */
  defId: Field.int32(),
  /**
   * Whether it's out in the den
   */
  placed: Field.boolean(),
  /**
   * Where it stands across
   */
  x: Field.int32(),
  /**
   * Where it stands down
   */
  y: Field.int32(),
  /**
   * Its drawn look
   */
  version: Field.int32(),
  /**
   * Whether it's flipped
   */
  flipped: Field.boolean(),
  /**
   * The den door's owner
   */
  userNameLink: Field.string(),
  /**
   * The masterpiece in it
   */
  masterpiece: Field.packet(ShownMasterpiece),
  /**
   * The mannequin's look, or null
   */
  mannequin: Field.optional(Field.packet(MannequinLook)),
  /**
   * Its eco switch
   */
  ecoConsumerState: Field.int32(),
}) {}

/**
 * A pet in the den
 * @class
 */
export class DenPet extends Packet.of({
  /**
   * Its id
   */
  invId: Field.int32(),
  /**
   * Its body bits
   */
  lBits: unsigned,
  /**
   * Its pattern bits
   */
  uBits: unsigned,
  /**
   * Its eye bits
   */
  eBits: unsigned,
  /**
   * Its place, or 0
   */
  denCategoryId: Field.int32(),
  /**
   * Where it stands across
   */
  denX: Field.int32(),
  /**
   * Where it stands down
   */
  denY: Field.int32(),
  /**
   * How it's flipped
   */
  denFlipped: Field.int32(),
  /**
   * When it was adopted
   */
  createdTs: Field.int32(),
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
   * What it's called
   */
  name: Field.string(),
}) {}

/**
 * The den's placed items
 * @class
 */
export class DenStateOutgoing extends SmartFox.xt(Outgoing.DenState, {
  /**
   * How many items follow
   */
  itemCount: Field.int32(),
  /**
   * How many pets follow the items
   */
  petCount: Field.int32(),
  /**
   * Makes the client load the den again
   */
  forceReload: Field.default(Field.boolean(), false),
  /**
   * The items, with no count in front
   */
  items: SmartFox.rest(Field.packet(PlacedDenItem)),
  /**
   * The pets
   */
  pets: SmartFox.rest(Field.packet(DenPet)),
}) {}
