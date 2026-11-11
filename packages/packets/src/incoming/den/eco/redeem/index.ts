import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../../headers/index.ts'

/**
 * Redeems the den's eco credits
 * @class
 */
export class DenEcoRedeemIncoming extends SmartFox.xt(
  Incoming.DenEcoRedeem,
  {},
) {}
