import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks whether a player blocks this one
 * @class
 */
export class BlockInfoIncoming extends SmartFox.xt(Incoming.BlockInfo, {
  /**
   * The other player's username
   */
  userName: Field.string(),
}) {}
