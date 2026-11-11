import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { shownPet } from '../data/index.ts'
import { Outgoing } from '../../headers/index.ts'
import { unsigned } from '../../unsigned/index.ts'

/**
 * Whether the looked up player is playing
 */
export const LookupStatus = {
  /**
   * Not playing
   */
  Offline: 0,
  /**
   * Playing
   */
  Online: 1,
  /**
   * Has no animal
   */
  Archived: 2,
  /**
   * No such player
   */
  Missing: 3,
} as const

/**
 * A piece of clothing the looked up animal wears
 * @class
 */
export class LookedUpItem extends Packet.of({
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
 * The looked up player's animal
 * @class
 */
export class LookedUpAvatar extends Packet.of({
  /**
   * The player's account type
   */
  accountType: Field.int32(),
  /**
   * Whether they're a guide
   */
  isGuide: Field.default(Field.boolean(), false),
  /**
   * Days since they last logged in
   */
  daysSinceLastLogin: Field.default(Field.int32(), 0),
  /**
   * Its id among the player's avatars
   */
  perUserAvId: Field.int32(),
  /**
   * Its slot
   */
  avInvId: Field.int32(),
  /**
   * The player's name bar
   */
  nameBar: Field.int32(),
  /**
   * The animal it is
   */
  avTypeId: Field.int32(),
  /**
   * The custom animal, or -1
   */
  customAvId: Field.int32(),
  /**
   * Its first colour
   */
  color1: unsigned,
  /**
   * Its second colour
   */
  color2: unsigned,
  /**
   * Its third colour
   */
  color3: unsigned,
  /**
   * Its name
   */
  avName: Field.string(),
  /**
   * The eyes it wears
   */
  eyesDefId: Field.int32(),
  /**
   * Its pattern, or 0
   */
  patternDefId: Field.int32(),
  /**
   * Its adventure level
   */
  questLevel: Field.int32(),
  /**
   * How many pieces of clothing follow the pet
   */
  itemCount: Field.int32(),
  /**
   * The player's session id, or -1
   */
  userId: Field.int32(),
  /**
   * Whether the username can be shown
   */
  userNameModerated: Field.default(Field.int32(), 1),
  /**
   * Its pet, or null
   */
  pet: shownPet,
  /**
   * The clothing it wears
   */
  items: SmartFox.rest(Field.packet(LookedUpItem)),
}) {}

/**
 * A player looked up
 * @class
 */
export class AvatarLookupOutgoing extends SmartFox.xt(Outgoing.AvatarLookup, {
  /**
   * The name looked up
   */
  userName: Field.string(),
  /**
   * The player's uuid, or empty
   */
  uuid: Field.default(Field.string(), ''),
  /**
   * Whether they're playing
   */
  status: Field.int32(),
  /**
   * Their animal, or null
   */
  avatar: Field.default(Field.optional(Field.packet(LookedUpAvatar)), null),
}) {}
