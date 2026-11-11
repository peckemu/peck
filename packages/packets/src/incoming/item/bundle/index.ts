import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Buys a shop's whole bundle
 * @class
 */
export class DiamondBundleIncoming extends SmartFox.xt(Incoming.DiamondBundle, {
  /**
   * The shop's list id
   */
  shopId: Field.int32(),
}) {}
