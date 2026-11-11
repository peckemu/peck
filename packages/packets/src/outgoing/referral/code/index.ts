import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The referral code
 * @class
 */
export class ReferralCodeOutgoing extends SmartFox.xt(Outgoing.ReferralCode, {
  /**
   * Whether it worked
   */
  status: Field.int32(),
  /**
   * The code
   */
  code: Field.string(),
}) {}
