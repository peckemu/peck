import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Says a beam caught the player
 * @class
 */
export class QuestBeamZapIncoming extends SmartFox.xt(Incoming.QuestBeamZap, {
  /**
   * The beam
   */
  actorId: Field.string(),
  /**
   * The player's session id
   */
  userId: Field.int32(),
}) {}
