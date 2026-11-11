import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Chooses the pet to walk with
 * @class
 */
export class PetSwitchIncoming extends SmartFox.xt(Incoming.PetSwitch, {
  /**
   * The pet, or 0
   */
  invId: Field.int32(),
}) {}
