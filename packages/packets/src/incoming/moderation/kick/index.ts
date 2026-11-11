import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Kicks a player
 * @class
 */
export class KickIncoming extends SmartFox.xt(Incoming.Kick, {
  /**
   * The player
   */
  userName: Field.string(),
  /**
   * The moderator's note
   */
  note: Field.string(),
}) {}
