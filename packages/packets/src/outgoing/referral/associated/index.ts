import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether the player has a referrer
 * @class
 */
export class ReferralAssociatedOutgoing extends SmartFox.xt(
  Outgoing.ReferralAssociated,
  {
    /**
     * Whether they do
     */
    status: Field.int32(),
  },
) {}
