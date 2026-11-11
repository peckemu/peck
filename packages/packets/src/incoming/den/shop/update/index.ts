import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../../headers/index.ts'

/**
 * Something put on a stand or repriced
 * @class
 */
export class StandListing extends Packet.of({
  /**
   * Clothing or a den item
   */
  itemKind: Field.int32(),
  /**
   * Its place in the owner's inventory
   */
  invIdx: Field.int32(),
  /**
   * Gems 0 or diamonds 3
   */
  currency: Field.int32(),
  /**
   * What it costs
   */
  cost: Field.int32(),
}) {}

/**
 * Something taken off a stand
 * @class
 */
export class StandRemoval extends Packet.of({
  /**
   * Clothing or a den item
   */
  itemKind: Field.int32(),
  /**
   * Its place in the owner's inventory
   */
  invIdx: Field.int32(),
}) {}

/**
 * Changes a den shop stand
 * @class
 */
export class DenShopUpdateIncoming extends SmartFox.xt(Incoming.DenShopUpdate, {
  /**
   * The stand
   */
  storeInvId: Field.int32(),
  /**
   * The stand's state the owner saw
   */
  state: Field.string(),
  /**
   * Listings added or changed
   */
  listings: Field.list(Field.packet(StandListing)),
  /**
   * Listings taken off
   */
  removals: Field.list(Field.packet(StandRemoval)),
}) {}
