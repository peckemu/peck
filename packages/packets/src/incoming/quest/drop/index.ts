import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Drops an item
 * @class
 */
export class QuestDropIncoming extends SmartFox.xt(Incoming.QuestDrop, {
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
  /**
   * The item
   */
  actorId: Field.string(),
  /**
   * The player's session id
   */
  userId: Field.int32(),
}) {}
