import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * What every buddy in the list carries
 */
const listedBuddyFields = {
  /**
   * Their username
   */
  username: Field.string(),
  /**
   * Their uuid
   */
  uuid: Field.string(),
  /**
   * Whether the name can be shown
   */
  nameShown: Field.default(Field.boolean(), true),
  /**
   * Their account type
   */
  accountType: Field.int32(),
} as const

/**
 * A buddy who isn't playing
 * @class
 */
export class ListedBuddy extends Packet.of(listedBuddyFields) {}

/**
 * A buddy who's playing
 * @class
 */
export class OnlineBuddy extends Packet.of({
  ...listedBuddyFields,
  /**
   * The party they're at, or -1
   */
  partyId: Field.default(Field.int32(), -1),
}) {}

/**
 * The buddy list
 * @class
 */
export class BuddyListOutgoing extends SmartFox.xt(Outgoing.BuddyList, {
  /**
   * 0 buddies, 1 blocked
   */
  kind: Field.default(Field.int32(), 0),
  /**
   * The buddies playing
   */
  online: Field.list(Field.packet(OnlineBuddy)),
  /**
   * The buddies not playing
   */
  offline: Field.list(Field.packet(ListedBuddy)),
}) {}

/**
 * The players blocked
 * @class
 */
export class BlockedListOutgoing extends SmartFox.xt(Outgoing.BuddyList, {
  /**
   * 0 buddies, 1 blocked
   */
  kind: Field.default(Field.int32(), 1),
  /**
   * Their usernames
   */
  usernames: Field.list(Field.string()),
}) {}
