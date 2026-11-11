import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Frees a pet
 * @class
 */
export class PetReleaseIncoming extends SmartFox.xt(Incoming.PetRelease, {
  /**
   * The pet
   */
  invId: Field.int32(),
}) {}
