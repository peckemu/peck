import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Blocks a player
 * @class
 */
export class BlockIncoming extends SmartFox.xt(Incoming.Block, {
  /**
   * The other player's username
   */
  userName: Field.string(),
}) {}
