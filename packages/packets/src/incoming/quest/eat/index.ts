import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Says a plant bit a phantom
 * @class
 */
export class QuestEatIncoming extends SmartFox.xt(Incoming.QuestEat, {
  /**
   * The plant
   */
  plantActorId: Field.string(),
  /**
   * The phantom
   */
  phantomActorId: Field.string(),
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
}) {}
