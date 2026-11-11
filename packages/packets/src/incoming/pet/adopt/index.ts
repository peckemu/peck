import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for a player's adopt a pet cards
 * @class
 */
export class AdoptAPetsIncoming extends SmartFox.xt(Incoming.AdoptAPets, {
  /**
   * Whose cards
   */
  userName: Field.string(),
}) {}
