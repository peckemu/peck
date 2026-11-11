import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * A gift picked
 * @class
 */
const giftPacketFields = {
  /**
   * The gift, or -1
   */
  index: Field.int32(),
  /**
   * Whether too few crystals were gathered
   */
  belowGoal: Field.int32(),
  /**
   * Whether it was thrown away
   */
  discarded: Field.int32(),
} as const

/**
 * Picks a gift
 * @class
 */
export class QuestGiftIncoming extends SmartFox.xt(Incoming.QuestGift, {
  ...giftPacketFields,
}) {}

/**
 * Picks a gift of their own
 * @class
 */
export class QuestPlayerGiftIncoming extends SmartFox.xt(
  Incoming.QuestPlayerGift,
  {
    ...giftPacketFields,
  },
) {}
