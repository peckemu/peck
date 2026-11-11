import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * A minigame's own message
 * @class
 */
export class MinigameMessageIncoming extends SmartFox.xt(
  Incoming.MinigameMessage,
  {
    /**
     * The game
     */
    gameDefId: Field.int32(),
    /**
     * What the game says
     */
    data: SmartFox.rest(Field.string()),
  },
) {}
