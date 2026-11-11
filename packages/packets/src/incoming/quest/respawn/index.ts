import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks to come back
 * @class
 */
export class QuestRespawnIncoming extends SmartFox.xt(Incoming.QuestRespawn, {
  /**
   * Always 0
   */
  reserved: Field.int32(),
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
}) {}
