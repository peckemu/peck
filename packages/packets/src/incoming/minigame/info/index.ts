import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks about minigames
 * @class
 */
export class MinigameInfoIncoming extends SmartFox.xt(Incoming.MinigameInfo, {
  /**
   * The games' definition ids
   */
  gameDefIds: SmartFox.rest(Field.int32()),
}) {}
