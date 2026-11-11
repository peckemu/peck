import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Finishes an adventure's minigame
 * @class
 */
export class QuestMinigameIncoming extends SmartFox.xt(Incoming.QuestMinigame, {
  /**
   * The actor that started it
   */
  actorName: Field.string(),
  /**
   * The state it carried
   */
  actorState: Field.int32(),
  /**
   * How it came out
   */
  result: Field.int32(),
}) {}
