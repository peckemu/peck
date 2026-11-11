import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Plants a seed
 * @class
 */
export class QuestPlantIncoming extends SmartFox.xt(Incoming.QuestPlant, {
  /**
   * The seed
   */
  defId: Field.int32(),
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
}) {}
