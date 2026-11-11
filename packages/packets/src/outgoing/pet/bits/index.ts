import { Field, Packet } from '@netifyjs/protocol'

import { unsigned } from '../../unsigned/index.ts'

/**
 * A pet's look bits after a change
 * @class
 */
export class PetBits extends Packet.of({
  /**
   * Its place in the owner's pets
   */
  invId: Field.int32(),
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
}) {}
