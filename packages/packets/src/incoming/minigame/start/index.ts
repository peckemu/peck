import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Starts a waiting minigame now
 * @class
 */
export class MinigameStartIncoming extends SmartFox.xt(Incoming.MinigameStart, {
  /**
   * The game
   */
  gameDefId: Field.int32(),
}) {}
