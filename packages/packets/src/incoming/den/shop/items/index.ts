import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../../headers/index.ts'

/**
 * Asks for a stand's stock
 * @class
 */
export class DenShopItemsIncoming extends SmartFox.xt(Incoming.DenShopItems, {
  /**
   * The stand's owner
   */
  ownerUserName: Field.string(),
  /**
   * The stand
   */
  storeInvId: Field.int32(),
}) {}
