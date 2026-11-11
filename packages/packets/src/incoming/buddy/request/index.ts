import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks a player to be a buddy
 * @class
 */
export class BuddyRequestIncoming extends SmartFox.xt(Incoming.BuddyRequest, {
  /**
   * The other player's username
   */
  userName: Field.string(),
}) {}
