import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for a page of the player's referrals
 * @class
 */
export class ReferralListIncoming extends SmartFox.xt(Incoming.ReferralList, {
  /**
   * The page, from 1
   */
  page: Field.int32(),
  /**
   * How many make a page
   */
  size: Field.int32(),
}) {}
