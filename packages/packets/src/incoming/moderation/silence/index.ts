import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Silences a player
 * @class
 */
export class SilenceIncoming extends SmartFox.xt(Incoming.Silence, {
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
