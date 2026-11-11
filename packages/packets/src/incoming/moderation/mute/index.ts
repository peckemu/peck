import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Mutes a player
 * @class
 */
export class MuteIncoming extends SmartFox.xt(Incoming.Mute, {
  /**
   * The player
   */
  userName: Field.string(),
  /**
   * How long
   */
  duration: Field.float64(),
  /**
   * The moderator's note
   */
  note: Field.string(),
}) {}
