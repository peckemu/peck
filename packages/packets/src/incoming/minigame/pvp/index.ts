import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks, accepts or turns down a two player game
 * @class
 */
export class MinigamePvpIncoming extends SmartFox.xt(Incoming.MinigamePvp, {
  /**
   * The game
   */
  gameDefId: Field.int32(),
  /**
   * Whether to ask or turn down
   */
  action: Field.int32(),
  /**
   * The player asked, or null
   */
  userName: Field.default(Field.optional(Field.string()), null),
}) {}
