import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { unsigned } from '../../../unsigned/index.ts'
import { Outgoing } from '../../../headers/index.ts'

/**
 * A den item on a stand as shoppers see it
 * @class
 */
export class ShopItemLook extends Packet.of({
  /**
   * Which of its looks
   */
  version: Field.int32(),
  /**
   * Whether its masterpiece was let through
   */
  approved: Field.default(Field.boolean(), true),
  /**
   * Its masterpiece's picture
   */
  uniqueImageId: Field.default(Field.string(), ''),
  /**
   * Who painted it
   */
  creatorGameId: Field.default(Field.int32(), 0),
  /**
   * The painter's uuid
   */
  creatorUuid: Field.default(Field.string(), ''),
}) {}

/**
 * Something on a den shop stand
 * @class
 */
export class ShopListing extends Packet.of({
  /**
   * Gems 0 or diamonds 3
   */
  currency: Field.int32(),
  /**
   * What it costs
   */
  cost: Field.int32(),
  /**
   * Den item 0, pet 1 or clothing 2
   */
  itemKind: Field.int32(),
  /**
   * Its place in the owner's inventory
   */
  invIdx: Field.int32(),
  /**
   * Its definition id
   */
  defId: Field.int32(),
  /**
   * The clothing's colour shoppers see, or null
   */
  color: Field.default(Field.optional(unsigned), null),
  /**
   * The den item's look shoppers see, or null
   */
  look: Field.default(Field.optional(Field.packet(ShopItemLook)), null),
}) {}

/**
 * A stand's stock
 * @class
 */
export class DenShopItemsOutgoing extends SmartFox.xt(Outgoing.DenShopItems, {
  /**
   * Always 1
   */
  found: Field.default(Field.int32(), 1),
  /**
   * How many listings, or -1
   */
  count: Field.int32(),
  /**
   * The stand's state, or null
   */
  state: Field.default(Field.optional(Field.int32()), null),
  /**
   * The listings
   */
  listings: SmartFox.rest(Field.packet(ShopListing)),
}) {
  /**
   * Says there's no such stand
   * @param room The target room
   */
  public static missing(room: number): DenShopItemsOutgoing {
    return DenShopItemsOutgoing.of({
      room,
      count: -1,
      listings: [],
    })
  }
}
