import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { unsigned } from '../unsigned/index.ts'
import { Outgoing } from '../headers/index.ts'

/**
 * One Jam-a-Gram as the inbox shows it
 * @class
 */
export class JamagramCard extends Packet.of({
  /**
   * Its id
   */
  id: Field.int32(),
  /**
   * Who sent it
   */
  senderName: Field.string(),
  /**
   * The card's picture
   */
  cardMediaId: Field.int32(),
  /**
   * The stamp's picture
   */
  stampMediaId: Field.int32(),
  /**
   * Whether it was opened
   */
  read: Field.boolean(),
  /**
   * What it says
   */
  message: Field.string(),
  /**
   * What it carries
   */
  type: Field.int32(),
  /**
   * The gift's id
   */
  giftId: Field.int32(),
  /**
   * The gift's colour, sent unsigned
   */
  giftColor: unsigned,
  /**
   * The gift's name
   */
  giftName: Field.string(),
  /**
   * The sender's account type
   */
  senderAccountType: Field.int32(),
  /**
   * The sender's name bar
   */
  nameBar: Field.default(Field.int32(), 0),
  /**
   * A second type the client reads but nothing sets
   */
  secondaryType: Field.default(Field.int32(), 0),
  /**
   * 0 a player, 1 AJHQ
   */
  senderType: Field.int32(),
  /**
   * Whether the sender's name may show
   */
  moderation: Field.default(Field.int32(), 1),
  /**
   * More about the gift
   */
  extra: Field.default(Field.string(), ''),
  /**
   * 0 normal, 1 valentine
   */
  specialType: Field.int32(),
}) {}

/**
 * The Jam-a-Grams
 * @class
 */
export class JamagramListOutgoing extends SmartFox.xt(Outgoing.JamagramList, {
  /**
   * How many, or -1
   */
  count: Field.int32(),
  /**
   * The cards
   */
  cards: SmartFox.rest(Field.packet(JamagramCard)),
}) {}

/**
 * A Jam-a-Gram arrived
 * @class
 */
export class JamagramPushOutgoing extends SmartFox.xt(Outgoing.JamagramPush, {
  /**
   * The card
   */
  card: Field.packet(JamagramCard),
}) {}

/**
 * Why a Jam-a-Gram wasn't sent
 */
export const JamagramRefusal = {
  /**
   * It can't go to them
   */
  Refused: 0,

  /**
   * Their inbox is full
   */
  Full: -1,

  /**
   * They aren't taking any
   */
  NotAccepting: -2,
} as const

/**
 * Why a Jam-a-Gram wasn't sent
 */
export type JamagramRefusal =
  (typeof JamagramRefusal)[keyof typeof JamagramRefusal]

/**
 * Whether a Jam-a-Gram was sent
 * @class
 */
export class JamagramSendOutgoing extends SmartFox.xt(Outgoing.JamagramSend, {
  /**
   * The result
   */
  result: Field.int32(),
}) {
  /**
   * Says it was sent
   * @param room The room
   * @returns The packet
   */
  public static sent(room: number): JamagramSendOutgoing {
    return JamagramSendOutgoing.of({
      room,
      result: 1,
    })
  }

  /**
   * Says it wasn't sent
   * @param room The room
   * @param refusal Why
   * @returns The packet
   */
  public static refused(
    room: number,
    refusal: JamagramRefusal = JamagramRefusal.Refused,
  ): JamagramSendOutgoing {
    return JamagramSendOutgoing.of({
      room,
      result: refusal,
    })
  }
}

/**
 * Whether a Jam-a-Gram was opened
 * @class
 */
export class JamagramReadOutgoing extends SmartFox.xt(Outgoing.JamagramRead, {
  /**
   * The card
   */
  messageId: Field.int32(),
  /**
   * Whether it worked
   */
  result: Field.int32(),
}) {}

/**
 * The Jam-a-Grams deleted
 * @class
 */
export class JamagramDeleteOutgoing extends SmartFox.xt(
  Outgoing.JamagramDelete,
  {
    /**
     * Whether it worked
     */
    result: Field.int32(),
    /**
     * How many
     */
    count: Field.int32(),
    /**
     * The cards
     */
    ids: SmartFox.rest(Field.int32()),
  },
) {}

/**
 * Whether a gift was kept
 * @class
 */
export class JamagramGiftOutgoing extends SmartFox.xt(Outgoing.JamagramGift, {
  /**
   * The card
   */
  messageId: Field.int32(),
  /**
   * Whether it worked
   */
  result: Field.int32(),
}) {}

/**
 * The answer to a buddy request card
 * @class
 */
export class JamagramBuddyOutgoing extends SmartFox.xt(Outgoing.JamagramBuddy, {
  /**
   * The result
   */
  result: Field.int32(),
}) {}

/**
 * Whether the privacy changed
 * @class
 */
export class JamagramPrivacyOutgoing extends SmartFox.xt(
  Outgoing.JamagramPrivacy,
  {
    /**
     * Whether it worked
     */
    result: Field.int32(),
  },
) {}

/**
 * A Jam-a-Gram's message changed
 * @class
 */
export class JamagramUpdateOutgoing extends SmartFox.xt(
  Outgoing.JamagramUpdate,
  {
    /**
     * The card
     */
    messageId: Field.int32(),
    /**
     * Its new message
     */
    message: Field.string(),
  },
) {}
