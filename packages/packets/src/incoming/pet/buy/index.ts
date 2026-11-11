import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Adopts a diamond pet
 * @class
 */
export class PetBuyIncoming extends SmartFox.xt(Incoming.PetBuy, {
  /**
   * The shop's list id
   */
  shopId: Field.int32(),
  /**
   * The diamond shop entry
   */
  itemDefId: Field.int32(),
  /**
   * Its look
   */
  lBits: Field.int32(),
  /**
   * More traits
   */
  uBits: Field.int32(),
  /**
   * Unused look bits
   */
  eBits: Field.uint32(),
  /**
   * The first part of its name
   */
  firstNameId: Field.int32(),
  /**
   * The second part of its name
   */
  secondNameId: Field.int32(),
  /**
   * Whether it is from a redemption card
   */
  fromRedemption: Field.int32(),
}) {}
