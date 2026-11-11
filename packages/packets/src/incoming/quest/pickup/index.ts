import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Picks up an item
 * @class
 */
export class QuestPickUpIncoming extends SmartFox.xt(Incoming.QuestPickUp, {
  /**
   * The item
   */
  actorId: Field.string(),
  /**
   * The player's session id
   */
  userId: Field.int32(),
}) {}
