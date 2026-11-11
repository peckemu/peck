import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Answers a buddy request
 * @class
 */
export class BuddyAnswerIncoming extends SmartFox.xt(Incoming.BuddyAnswer, {
  /**
   * The asker
   */
  userName: Field.string(),
  /**
   * 1 to accept
   */
  accept: Field.int32(),
}) {}
