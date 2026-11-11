import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'
import { FramedMasterpiece } from '../../masterpiece/index.ts'
import { unsigned } from '../../unsigned/index.ts'
import { TradedClothing } from '../list/index.ts'

/**
 * What happened to a trade
 */
export const TradeStatus = {
  /**
   * Someone offers a trade
   */
  Offer: 0,

  /**
   * Accepted or done
   */
  Accepted: 1,

  /**
   * Declined
   */
  Denied: 2,

  /**
   * The item is gone
   */
  Gone: 3,

  /**
   * They can't trade right now
   */
  Busy: 4,

  /**
   * Their inventory is full
   */
  Full: 5,

  /**
   * The trade closed
   */
  Closed: 6,

  /**
   * They are in another world
   */
  Elsewhere: 7,

  /**
   * The pet is out
   */
  PetInUse: 9,
} as const

export type TradeStatus = (typeof TradeStatus)[keyof typeof TradeStatus]

/**
 * Kinds of thing a trade moves
 */
export const TradedKind = {
  /**
   * Clothing
   */
  Clothing: 0,
  /**
   * A den item
   */
  DenItem: 1,
  /**
   * A pet
   */
  Pet: 2,
} as const

/**
 * Clothing offered in a trade
 * @class
 */
export class OfferedClothing extends Packet.of({
  /**
   * Its definition id
   */
  defId: Field.int32(),
  /**
   * Its colour
   */
  color: unsigned,
}) {}

/**
 * A den item offered in a trade
 * @class
 */
export class OfferedDenItem extends Packet.of({
  /**
   * Its definition id
   */
  defId: Field.int32(),
  /**
   * Which of its looks
   */
  version: Field.int32(),
  /**
   * The masterpiece it holds
   */
  masterpiece: Field.packet(FramedMasterpiece),
}) {}

/**
 * A pet offered in a trade
 * @class
 */
export class OfferedPet extends Packet.of({
  /**
   * The adoption time in seconds
   */
  createdTs: Field.int32(),
  /**
   * The kind of pet
   */
  defId: Field.int32(),
  /**
   * Its place in the owner's pets
   */
  invId: Field.int32(),
  /**
   * Its look
   */
  lBits: unsigned,
  /**
   * Extra traits
   */
  uBits: unsigned,
  /**
   * Unused look bits
   */
  eBits: unsigned,
  /**
   * Its personality
   */
  personalityDefId: Field.int32(),
  /**
   * Its favourite toy
   */
  favoriteToyDefId: Field.int32(),
  /**
   * Its favourite food
   */
  favoriteFoodDefId: Field.int32(),
  /**
   * Its name
   */
  name: Field.string(),
}) {}

/**
 * A den item received in a trade
 * @class
 */
export class ReceivedDenItem extends Packet.of({
  /**
   * Its new place in the inventory
   */
  invIdx: Field.int32(),
  /**
   * Its definition id
   */
  defId: Field.int32(),
  /**
   * Which of its looks
   */
  version: Field.int32(),
  /**
   * The masterpiece it holds
   */
  masterpiece: Field.packet(FramedMasterpiece),
}) {}

/**
 * A pet received in a trade
 * @class
 */
export class ReceivedPet extends Packet.of({
  /**
   * The adoption time in seconds
   */
  createdTs: Field.int32(),
  /**
   * Its new place in the pets
   */
  invId: Field.int32(),
  /**
   * The kind of pet
   */
  defId: Field.int32(),
  /**
   * Its look
   */
  lBits: unsigned,
  /**
   * Extra traits
   */
  uBits: unsigned,
  /**
   * Unused look bits
   */
  eBits: unsigned,
  /**
   * Its personality
   */
  personalityDefId: Field.int32(),
  /**
   * Its favourite toy
   */
  favoriteToyDefId: Field.int32(),
  /**
   * Its favourite food
   */
  favoriteFoodDefId: Field.int32(),
  /**
   * Its name
   */
  name: Field.string(),
}) {}

/**
 * Something received in a trade
 * @class
 */
export class ReceivedItem extends Packet.of({
  /**
   * What kind of thing it is
   */
  kind: Field.int32(),
  /**
   * The clothing, or null
   */
  clothing: Field.default(Field.optional(Field.packet(TradedClothing)), null),
  /**
   * The den item, or null
   */
  denItem: Field.default(Field.optional(Field.packet(ReceivedDenItem)), null),
  /**
   * The pet, or null
   */
  pet: Field.default(Field.optional(Field.packet(ReceivedPet)), null),
}) {}

/**
 * Something given away in a trade
 * @class
 */
export class GivenItem extends Packet.of({
  /**
   * What kind of thing it was
   */
  kind: Field.int32(),
  /**
   * Its place in the giver's inventory
   */
  invIdx: Field.int32(),
}) {}

/**
 * Why a trade stopped, or where the other player is
 * @class
 */
export class TradeOutgoing extends SmartFox.xt(Outgoing.Trade, {
  /**
   * What happened
   */
  status: Field.int32(),
  /**
   * The player or room it's about, or null
   */
  subject: Field.default(Field.optional(Field.string()), null),
  /**
   * Whether the player's name may show, or null
   */
  nameShown: Field.default(Field.optional(Field.boolean()), null),
}) {
  /**
   * Says why a trade didn't happen
   * @param status why not
   * @param userName who it's about
   */
  public static refused(status: TradeStatus, userName: string): TradeOutgoing {
    return TradeOutgoing.of({ status, subject: userName, nameShown: true })
  }

  /**
   * Closes the trade without a message
   */
  public static closed(): TradeOutgoing {
    return TradeOutgoing.of({ status: TradeStatus.Closed })
  }

  /**
   * Refuses a trade with someone in another world
   * @param roomName the room they're in
   */
  public static elsewhere(roomName: string): TradeOutgoing {
    return TradeOutgoing.of({
      status: TradeStatus.Elsewhere,
      subject: roomName,
    })
  }
}

/**
 * A trade offered to the player
 * @class
 */
export class TradeOfferOutgoing extends SmartFox.xt(Outgoing.Trade, {
  /**
   * Always an offer
   */
  status: Field.default(Field.int32(), TradeStatus.Offer),
  /**
   * The player offering
   */
  userName: Field.string(),
  /**
   * Whether their name may show
   */
  nameShown: Field.default(Field.boolean(), true),
  /**
   * The kind of thing wanted
   */
  wantedKind: Field.int32(),
  /**
   * Its place in the owner's inventory
   */
  wantedInvIdx: Field.int32(),
  /**
   * How much clothing is offered
   */
  clothingCount: Field.int32(),
  /**
   * How many den items are offered
   */
  denItemCount: Field.int32(),
  /**
   * How many pets are offered
   */
  petCount: Field.int32(),
  /**
   * The clothing offered
   */
  clothing: SmartFox.rest(Field.packet(OfferedClothing)),
  /**
   * The den items offered
   */
  denItems: SmartFox.rest(Field.packet(OfferedDenItem)),
  /**
   * The pets offered
   */
  pets: SmartFox.rest(Field.packet(OfferedPet)),
}) {}

/**
 * A trade was accepted, or went through
 * @class
 */
export class TradeDoneOutgoing extends SmartFox.xt(Outgoing.Trade, {
  /**
   * Always accepted
   */
  status: Field.default(Field.int32(), TradeStatus.Accepted),
  /**
   * Whether the trade went through
   */
  done: Field.boolean(),
  /**
   * What the player got, or null
   */
  received: Field.default(
    Field.optional(Field.list(Field.packet(ReceivedItem))),
    null,
  ),
  /**
   * What the player gave, or null
   */
  given: Field.default(
    Field.optional(Field.list(Field.packet(GivenItem))),
    null,
  ),
}) {}
