import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A buddyship ended
 * @class
 */
export class BuddyRemoveOutgoing extends SmartFox.xt(Outgoing.BuddyRemove, {
  /**
   * The other player's username
   */
  userName: Field.string(),
}) {}
