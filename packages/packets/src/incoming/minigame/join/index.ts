import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Joins a minigame
 * @class
 */
export class MinigameJoinIncoming extends SmartFox.xt(Incoming.MinigameJoin, {
  /**
   * The game
   */
  gameDefId: Field.int32(),
  /**
   * Whether to play with others
   */
  multiplayer: Field.int32(),
  /**
   * The pro mode, or 0
   */
  proModeId: Field.int32(),
  /**
   * The host's session id, or -1
   */
  hostUserId: Field.int32(),
}) {}
