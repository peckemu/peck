import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Moves in a side scrolling adventure
 * @class
 */
export class QuestScrollIncoming extends SmartFox.xt(Incoming.QuestScroll, {
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
  /**
   * The keys down and the move
   */
  flags: Field.int32(),
}) {}
