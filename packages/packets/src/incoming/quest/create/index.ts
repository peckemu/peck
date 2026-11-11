import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Opens a private adventure
 * @class
 */
export class QuestCreateIncoming extends SmartFox.xt(Incoming.QuestCreate, {
  /**
   * The player's room
   */
  roomName: Field.string(),
  /**
   * The adventure
   */
  scriptDefId: Field.int32(),
  /**
   * Normal 0 or hard 1
   */
  difficulty: Field.int32(),
}) {}
