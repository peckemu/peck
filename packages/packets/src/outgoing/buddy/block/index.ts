import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a player was blocked
 * @class
 */
export class BlockOutgoing extends SmartFox.xt(Outgoing.Block, {
  /**
   * The other player's username
   */
  userName: Field.string(),
  /**
   * Whether it worked
   */
  result: Field.boolean(),
}) {}
