import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Puts clothing on and takes it off
 * @class
 */
export class ItemUseIncoming extends SmartFox.xt(Incoming.ItemUse, {
  /**
   * How many to put on
   */
  wearCount: Field.int32(),
  /**
   * How many to take off
   */
  removeCount: Field.int32(),
  /**
   * The items
   */
  invIds: SmartFox.rest(Field.string()),
}) {}
