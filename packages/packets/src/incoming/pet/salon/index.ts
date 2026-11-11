import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Changes the pet in the salon
 * @class
 */
export class PetSalonIncoming extends SmartFox.xt(Incoming.PetSalon, {
  /**
   * The first salon look
   */
  cat9: Field.int32(),
  /**
   * The second salon look
   */
  cat10: Field.int32(),
  /**
   * The third salon look
   */
  cat11: Field.int32(),
  /**
   * Land 0 or ocean 1
   */
  enviroType: Field.int32(),
}) {}
