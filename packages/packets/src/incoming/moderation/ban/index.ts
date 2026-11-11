import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Bans a player
 * @class
 */
export class BanIncoming extends SmartFox.xt(Incoming.Ban, {
  /**
   * The player
   */
  userName: Field.string(),
  /**
   * How long
   */
  duration: Field.float64(),
  /**
   * The rule broken
   */
  reasonId: Field.int32(),
  /**
   * The moderator's note
   */
  note: Field.string(),
}) {}
