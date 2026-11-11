import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Shows or hides the mastery badge
 * @class
 */
export class PetMasteryIncoming extends SmartFox.xt(Incoming.PetMastery, {
  /**
   * 1 to show it
   */
  show: Field.int32(),
  /**
   * The pet
   */
  invId: Field.int32(),
}) {}
