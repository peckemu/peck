import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Changes how the player's wall looks
 * @class
 */
export class WallParametersIncoming extends SmartFox.xt(
  Incoming.WallParameters,
  {
    /**
     * What changed
     */
    changes: Field.string(),
  },
) {}
