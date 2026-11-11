import { Field, Packet } from '@netifyjs/protocol'
import { QuestPickUpResult } from '@peck/shared'

import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * An item a player moved, and where it is now
 * @class
 */
export class QuestMovedItem extends Packet.of({
  /**
   * The item
   */
  actorId: Field.string(),
  /**
   * Its inner radius
   */
  innerRadius: Field.default(Field.int32(), 0),
  /**
   * Its outer radius
   */
  outerRadius: Field.default(Field.int32(), 0),
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
}) {}

/**
 * Where items were moved
 * @class
 */
export class QuestMovedItemsOutgoing extends SmartFox.xt(
  Outgoing.QuestMovedItems,
  {
    /**
     * The items
     */
    items: SmartFox.rest(Field.packet(QuestMovedItem)),
  },
) {}

/**
 * What a pick up came to
 * @class
 */
export class QuestPickUpOutgoing extends SmartFox.xt(Outgoing.QuestPickUp, {
  /**
   * The result
   */
  result: Field.int32(),
  /**
   * The item, or the one already held
   */
  actorId: Field.default(Field.optional(Field.string()), null),
  /**
   * The player's session id, or null
   */
  userId: Field.default(Field.optional(Field.int32()), null),
  /**
   * Where across it landed, or null
   */
  x: Field.default(Field.optional(Field.int32()), null),
  /**
   * Where down it landed, or null
   */
  y: Field.default(Field.optional(Field.int32()), null),
}) {
  /**
   * Says the player already carries something
   * @param room The target room
   * @param heldItem The item carried
   * @returns The packet
   */
  public static holding(room: number, heldItem: string): QuestPickUpOutgoing {
    return QuestPickUpOutgoing.of({
      room,
      result: QuestPickUpResult.Holding,
      actorId: heldItem,
    })
  }

  /**
   * Says an item was picked up
   * @param room The target room
   * @param actorId The item
   * @param userId The player's session id
   * @returns The packet
   */
  public static pickedUp(
    room: number,
    actorId: string,
    userId: number,
  ): QuestPickUpOutgoing {
    return QuestPickUpOutgoing.of({
      room,
      result: QuestPickUpResult.PickedUp,
      actorId,
      userId,
    })
  }

  /**
   * Refuses a pick up
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): QuestPickUpOutgoing {
    return QuestPickUpOutgoing.of({
      room,
      result: QuestPickUpResult.Refused,
    })
  }

  /**
   * Says an item was put down
   * @param room The target room
   * @param actorId The item
   * @param userId The player's session id
   * @param x Where across
   * @param y Where down
   * @returns The packet
   */
  public static dropped(
    room: number,
    actorId: string,
    userId: number,
    x: number,
    y: number,
  ): QuestPickUpOutgoing {
    return QuestPickUpOutgoing.of({
      room,
      result: QuestPickUpResult.Dropped,
      actorId,
      userId,
      x,
      y,
    })
  }
}

/**
 * Hands a player an item
 * @class
 */
export class QuestGiveItemOutgoing extends SmartFox.xt(Outgoing.QuestGiveItem, {
  /**
   * The item
   */
  actorId: Field.string(),
}) {}
