import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the referral code
 * @class
 */
export class ReferralCodeIncoming extends SmartFox.xt(
  Incoming.ReferralCode,
  {},
) {}
