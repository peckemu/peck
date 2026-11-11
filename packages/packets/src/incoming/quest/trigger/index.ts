import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Sets off an actor
 * @class
 */
export class QuestTriggerIncoming extends SmartFox.xt(Incoming.QuestTrigger, {
  /**
   * The actor
   */
  actorId: Field.string(),
  /**
   * Which way it was set off
   */
  value: Field.int32(),
}) {}
