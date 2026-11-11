import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks where a buddy is
 * @class
 */
export class BuddyWhereIncoming extends SmartFox.xt(Incoming.BuddyWhere, {
  /**
   * The other player's username
   */
  userName: Field.string(),
}) {}
