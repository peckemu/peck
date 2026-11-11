import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Starts an adventure
 * @class
 */
export class QuestStartIncoming extends SmartFox.xt(Incoming.QuestStart, {
  /**
   * The lobby room
   */
  roomName: Field.string(),
}) {}
