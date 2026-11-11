import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Sets one of the player's pending flags
 * @class
 */
export class AvatarPendingFlagIncoming extends SmartFox.xt(
  Incoming.AvatarPendingFlag,
  {
    /**
     * The flag's bit
     */
    flag: Field.int32(),
  },
) {}
