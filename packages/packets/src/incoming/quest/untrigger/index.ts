import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Leaves an actor's area
 * @class
 */
export class QuestUntriggerIncoming extends SmartFox.xt(
  Incoming.QuestUntrigger,
  {
    /**
     * The actor
     */
    actorId: Field.string(),
  },
) {}
