import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Saves the den editor's changes
 * @class
 */
export class DenStateSaveIncoming extends SmartFox.xt(Incoming.DenStateSave, {
  /**
   * How many changes follow
   */
  count: Field.int32(),
  /**
   * The changes
   */
  changes: SmartFox.rest(Field.string()),
}) {}
