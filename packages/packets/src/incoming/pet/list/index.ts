import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for a player's pets
 * @class
 */
export class PetListIncoming extends SmartFox.xt(Incoming.PetList, {
  /**
   * Whose pets
   */
  userName: Field.string(),
}) {}
