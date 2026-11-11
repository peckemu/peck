import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A player left a minigame
 * @class
 */
export class MinigameLeftOutgoing extends SmartFox.xt(Outgoing.MinigameLeft, {
  /**
   * Their session id
   */
  userId: Field.int32(),
}) {}
