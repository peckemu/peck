import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Which den items were saved
 * @class
 */
export class DenStateSavedOutgoing extends SmartFox.xt(Outgoing.DenStateSaved, {
  /**
   * The items' places in the den items
   */
  invIdxs: SmartFox.rest(Field.int32()),
}) {}
