import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * How many adopt a pet cards a player has
 * @class
 */
export class AdoptAPetCountOutgoing extends SmartFox.xt(
  Outgoing.AdoptAPetCount,
  {
    /**
     * How many
     */
    count: Field.int32(),
  },
) {}
