import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a player blocks this one
 * @class
 */
export class BlockInfoOutgoing extends SmartFox.xt(Outgoing.BlockInfo, {
  /**
   * The other player's username
   */
  userName: Field.string(),
  /**
   * Whether they do
   */
  result: Field.boolean(),
}) {}
