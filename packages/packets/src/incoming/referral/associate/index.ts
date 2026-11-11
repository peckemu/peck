import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Names the player's referrer
 * @class
 */
export class ReferralAssociateIncoming extends SmartFox.xt(
  Incoming.ReferralAssociate,
  {
    /**
     * The referrer's username
     */
    username: Field.string(),
  },
) {}
