import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Kicks a player from a private lobby
 * @class
 */
export class QuestKickIncoming extends SmartFox.xt(Incoming.QuestKick, {
  /**
   * The player's username
   */
  userName: Field.string(),
}) {}
