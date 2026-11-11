import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * What came of a buddy request
 */
export const BuddyRequestStatus = {
  /**
   * Someone asks this player
   */
  Asked: 0,

  /**
   * Sent
   */
  Sent: 1,

  /**
   * Their list is full
   */
  TheirListFull: 2,

  /**
   * They don't take requests
   */
  NotTaking: 3,

  /**
   * The player's list is full
   */
  MyListFull: 4,

  /**
   * This player blocks them
   */
  UnblockFirst: 5,
} as const

export type BuddyRequestStatus =
  (typeof BuddyRequestStatus)[keyof typeof BuddyRequestStatus]

/**
 * What came of a buddy request
 * @class
 */
export class BuddyRequestOutgoing extends SmartFox.xt(Outgoing.BuddyRequest, {
  /**
   * What came of it
   */
  status: Field.int32(),
  /**
   * The other player's username
   */
  userName: Field.string(),
  /**
   * Whether the name can be shown
   */
  userNameModerated: Field.int32(),
}) {}
