import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../headers/index.ts'

/**
 * Asks for the Jam-a-Grams
 * @class
 */
export class JamagramListIncoming extends SmartFox.xt(Incoming.JamagramList, {
  /**
   * The rest
   */
  rest: SmartFox.rest(Field.string()),
}) {}

/**
 * Sends a Jam-a-Gram
 * @class
 */
export class JamagramSendIncoming extends SmartFox.xt(Incoming.JamagramSend, {
  /**
   * Who it is for
   */
  userName: Field.string(),
  /**
   * The card's picture
   */
  cardMediaId: Field.int32(),
  /**
   * The stamp's picture
   */
  stampMediaId: Field.int32(),
  /**
   * 1 safe chat, 2 typed
   */
  messageType: Field.int32(),
  /**
   * What it says
   */
  message: Field.string(),
  /**
   * What it carries
   */
  type: Field.int32(),
  /**
   * The gift's inventory index, or -1
   */
  giftInvIdx: Field.int32(),
  /**
   * 0 normal, 1 valentine
   */
  specialType: Field.int32(),
}) {}

/**
 * Opens a Jam-a-Gram
 * @class
 */
export class JamagramReadIncoming extends SmartFox.xt(Incoming.JamagramRead, {
  /**
   * The card
   */
  messageId: Field.int32(),
}) {}

/**
 * Deletes a Jam-a-Gram
 * @class
 */
export class JamagramDeleteIncoming extends SmartFox.xt(
  Incoming.JamagramDelete,
  {
    /**
     * The card
     */
    messageId: Field.int32(),
  },
) {}

/**
 * Accepts or returns a gift
 * @class
 */
export class JamagramGiftIncoming extends SmartFox.xt(Incoming.JamagramGift, {
  /**
   * The card
   */
  messageId: Field.int32(),
  /**
   * 1 to keep it
   */
  accept: Field.int32(),
  /**
   * The rest
   */
  rest: SmartFox.rest(Field.string()),
}) {}

/**
 * Answers a buddy request card
 * @class
 */
export class JamagramBuddyIncoming extends SmartFox.xt(Incoming.JamagramBuddy, {
  /**
   * The rest
   */
  rest: SmartFox.rest(Field.string()),
}) {}

/**
 * Clears the inbox cache
 * @class
 */
export class JamagramClearIncoming extends SmartFox.xt(
  Incoming.JamagramClear,
  {},
) {}

/**
 * Changes Jam-a-Gram privacy
 * @class
 */
export class JamagramPrivacyIncoming extends SmartFox.xt(
  Incoming.JamagramPrivacy,
  {
    /**
     * 0 nobody, 1 buddies, 2 everyone
     */
    setting: Field.int32(),
  },
) {}
