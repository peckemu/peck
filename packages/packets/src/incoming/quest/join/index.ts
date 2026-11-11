import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Joins or opens a public adventure
 * @class
 */
export class QuestJoinIncoming extends SmartFox.xt(Incoming.QuestJoin, {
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
  /**
   * Always 0
   */
  reserved: Field.int32(),
}) {}
