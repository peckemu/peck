import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether the wall's look was kept
 * @class
 */
export class WallParametersOutgoing extends SmartFox.xt(
  Outgoing.WallParameters,
  {
    /**
     * Whether it was
     */
    result: Field.int32(),
  },
) {}
