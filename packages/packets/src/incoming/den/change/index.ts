import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Switches the player's den room
 * @class
 */
export class DenChangeIncoming extends SmartFox.xt(Incoming.DenChange, {
  /**
   * The den room's place in the player's den rooms
   */
  invIdx: Field.int32(),
}) {}
