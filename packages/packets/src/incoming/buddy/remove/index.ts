import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Ends a buddyship
 * @class
 */
export class BuddyRemoveIncoming extends SmartFox.xt(Incoming.BuddyRemove, {
  /**
   * The other player's username
   */
  userName: Field.string(),
}) {}
