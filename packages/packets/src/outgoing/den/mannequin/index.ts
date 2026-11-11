import { Field, Packet } from '@netifyjs/protocol'

/**
 * What a mannequin looks like and wears, all zeros for a bare one
 * @class
 */
export class MannequinLook extends Packet.of({
  /**
   * Its body colour
   */
  baseColor: Field.default(Field.int32(), 0),
  /**
   * Its pattern's colour
   */
  patternColor: Field.default(Field.int32(), 0),
  /**
   * Its pattern
   */
  patternDefId: Field.default(Field.int32(), 0),
  /**
   * Its eye colour
   */
  eyeColor: Field.default(Field.int32(), 0),
  /**
   * Its eyes
   */
  eyeDefId: Field.default(Field.int32(), 0),
  /**
   * What's on its tail
   */
  tail: Field.default(Field.int32(), 0),
  /**
   * What's on its legs
   */
  leg: Field.default(Field.int32(), 0),
  /**
   * What's on its back
   */
  back: Field.default(Field.int32(), 0),
  /**
   * What's round its neck
   */
  neck: Field.default(Field.int32(), 0),
  /**
   * What's on its head
   */
  head: Field.default(Field.int32(), 0),
}) {}
