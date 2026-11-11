import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a player was unblocked
 * @class
 */
export class UnblockOutgoing extends SmartFox.xt(Outgoing.Unblock, {
  /**
   * The other player's username
   */
  userName: Field.string(),
  /**
   * Whether it worked
   */
  result: Field.boolean(),
}) {}
