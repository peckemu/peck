import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Joins a two player game a player hosts
 * @class
 */
export class MinigameCustomPvpIncoming extends SmartFox.xt(
  Incoming.MinigameCustomPvp,
  {
    /**
     * The game
     */
    gameDefId: Field.int32(),
    /**
     * The client's action
     */
    action: Field.int32(),
    /**
     * The host's username
     */
    userName: Field.string(),
  },
) {}
