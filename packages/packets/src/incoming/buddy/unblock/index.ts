import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Unblocks a player
 * @class
 */
export class UnblockIncoming extends SmartFox.xt(Incoming.Unblock, {
  /**
   * The other player's username
   */
  userName: Field.string(),
}) {}
