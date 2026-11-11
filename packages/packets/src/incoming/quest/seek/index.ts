import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks an actor to seek
 * @class
 */
export class QuestSeekIncoming extends SmartFox.xt(Incoming.QuestSeek, {
  /**
   * The actor
   */
  actorId: Field.string(),
  /**
   * What it seeks
   */
  seekType: Field.int32(),
}) {}
