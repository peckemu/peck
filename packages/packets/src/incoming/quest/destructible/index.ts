import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Says a phantom hit a destructible
 * @class
 */
export class QuestDestructibleIncoming extends SmartFox.xt(
  Incoming.QuestDestructible,
  {
    /**
     * The phantom
     */
    phantomActorId: Field.string(),
    /**
     * The destructible
     */
    destructibleActorId: Field.string(),
  },
) {}
