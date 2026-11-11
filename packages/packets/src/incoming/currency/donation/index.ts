import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Donates gems
 * @class
 */
export class GemDonationIncoming extends SmartFox.xt(Incoming.GemDonation, {
  /**
   * The gems
   */
  amount: Field.int32(),
}) {}
