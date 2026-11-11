import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Why a buddy changed
 */
export const BuddyChange = {
  /**
   * They came online or went
   */
  Update: 0,

  /**
   * They took this player's request
   */
  Accepted: 1,

  /**
   * This player took their request
   */
  Added: 2,

  /**
   * They changed their username
   */
  Renamed: 3,
} as const

export type BuddyChange = (typeof BuddyChange)[keyof typeof BuddyChange]

/**
 * Where a buddy's avatar is
 * @class
 */
export class BuddyAvatar extends Packet.of({
  /**
   * Its id among the buddy's avatars
   */
  perUserId: Field.int32(),
  /**
   * The party they're at, or -1
   */
  partyId: Field.default(Field.int32(), -1),
}) {}

/**
 * A buddy changed
 * @class
 */
export class BuddyStatusOutgoing extends SmartFox.xt(Outgoing.BuddyStatus, {
  /**
   * Whether the avatar follows
   */
  withAvatar: Field.default(Field.boolean(), false),
  /**
   * Their username
   */
  userName: Field.string(),
  /**
   * Their uuid
   */
  uuid: Field.string(),
  /**
   * Whether the name can be shown
   */
  nameShown: Field.default(Field.boolean(), true),
  /**
   * Whether they're playing
   */
  online: Field.boolean(),
  /**
   * Their account type
   */
  accountType: Field.int32(),
  /**
   * Why it changed
   */
  change: Field.int32(),
  /**
   * Their avatar's name, or their new username
   */
  name: Field.default(Field.string(), ''),
  /**
   * Their avatar, or null
   */
  avatar: Field.default(Field.optional(Field.packet(BuddyAvatar)), null),
}) {}
