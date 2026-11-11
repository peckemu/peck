import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks whether the player has a referrer
 * @class
 */
export class ReferralAssociatedIncoming extends SmartFox.xt(
  Incoming.ReferralAssociated,
  {},
) {}
