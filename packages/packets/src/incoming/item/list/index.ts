import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for an avatar's items
 * @class
 */
export class ItemListIncoming extends SmartFox.xt(Incoming.ItemList, {
  /**
   * Whose avatar
   */
  userName: Field.string(),
  /**
   * Which avatar
   */
  perUserAvId: Field.int32(),
  /**
   * Whether to list everything
   */
  full: Field.int32(),
}) {}
