import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Finishes a room minigame
 * @class
 */
export class QuestRoomGameIncoming extends SmartFox.xt(Incoming.QuestRoomGame, {
  /**
   * The adventure room
   */
  roomName: Field.string(),
  /**
   * How it came out
   */
  result: Field.int32(),
}) {}
