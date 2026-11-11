import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Says a plant started eating
 * @class
 */
export class QuestPlantAteIncoming extends SmartFox.xt(Incoming.QuestPlantAte, {
  /**
   * The plant
   */
  plantActorId: Field.string(),
  /**
   * The phantom, or empty
   */
  phantomActorId: Field.string(),
}) {}
