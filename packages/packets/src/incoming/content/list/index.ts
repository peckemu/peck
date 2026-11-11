import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for a generic list
 * @class
 */
export class GenericListIncoming extends SmartFox.xt(Incoming.GenericList, {
  /**
   * The list id
   */
  listId: Field.int32(),
}) {}
