import { Field, Packet } from '@netifyjs/protocol'
import { QuestPrizeKind } from '@peck/shared'

import { SmartFox } from '@peck/protocol'

import { unsigned } from '../../unsigned/index.ts'
import { Outgoing } from '../../headers/index.ts'

/**
 * A prize shown
 */
export type ShownPrize = {
  /**
   * What it is
   */
  readonly kind: QuestPrizeKind

  /**
   * The item or the amount
   */
  readonly value: number

  /**
   * The clothing colour
   */
  readonly color: number
}

/**
 * How a treasure's popup looks
 */
export const TreasurePopup = {
  /**
   * An ordinary chest
   */
  Plain: 0,
  /**
   * A member chest
   */
  Members: 2,
} as const

/**
 * A treasure's prize
 * @class
 */
export class QuestTreasureOutgoing extends SmartFox.xt(Outgoing.QuestTreasure, {
  /**
   * The treasure
   */
  actorId: Field.string(),
  /**
   * What the prize is
   */
  prize: Field.int32(),
  /**
   * The item or the amount
   */
  value: Field.int32(),
  /**
   * The clothing colour
   */
  color: unsigned,
  /**
   * The popup's look
   */
  popup: Field.default(Field.int32(), TreasurePopup.Plain),
}) {
  /**
   * Opens an empty treasure
   * @param room The target room
   * @param actorId The treasure
   * @returns The packet
   */
  public static opened(room: number, actorId: string): QuestTreasureOutgoing {
    return new QuestTreasureOutgoing({
      room,
      actorId,
      prize: QuestPrizeKind.Open,
      value: 0,
      color: 0,
    })
  }

  /**
   * Closes a treasure
   * @param room The target room
   * @param actorId The treasure
   * @returns The packet
   */
  public static reset(room: number, actorId: string): QuestTreasureOutgoing {
    return new QuestTreasureOutgoing({
      room,
      actorId,
      prize: QuestPrizeKind.Reset,
      value: 0,
      color: 0,
    })
  }
}

/**
 * One gift on a reward screen
 * @class
 */
export class QuestGift extends Packet.of({
  /**
   * What it is
   */
  kind: Field.int32(),
  /**
   * The item or the amount
   */
  value: Field.int32(),
  /**
   * The clothing colour
   */
  color: unsigned,
}) {}

/**
 * An adventure's gifts
 * @class
 */
export class QuestGiftsOutgoing extends SmartFox.xt(Outgoing.QuestGifts, {
  /**
   * How many gifts
   */
  count: Field.int32(),
  /**
   * The screen's look
   */
  popupType: Field.int32(),
  /**
   * The gifts
   */
  gifts: SmartFox.rest(Field.packet(QuestGift)),
}) {}

/**
 * A player's own gifts
 * @class
 */
export class QuestPlayerGiftsOutgoing extends SmartFox.xt(
  Outgoing.QuestPlayerGifts,
  {
    /**
     * How many gifts
     */
    count: Field.int32(),
    /**
     * The screen's look
     */
    popupType: Field.int32(),
    /**
     * The gifts
     */
    gifts: SmartFox.rest(Field.packet(QuestGift)),
  },
) {}
