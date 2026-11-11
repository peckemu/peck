import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A moderator's unseen state
 * @class
 */
export class InvisibleOutgoing extends SmartFox.xt(Outgoing.Invisible, {
  /**
   * Whether they are unseen
   */
  invisible: Field.boolean(),
}) {}
