import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'
import { unsigned } from '../../unsigned/index.ts'

/**
 * One of the player's own avatars
 * @class
 */
export class ListedAvatar extends Packet.of({
  /**
   * Its id among the player's avatars
   */
  perUserAvId: Field.int32(),
  /**
   * Its slot
   */
  avInvId: Field.int32(),
  /**
   * Its name
   */
  avName: Field.string(),
  /**
   * The animal it is
   */
  avTypeId: Field.int32(),
  /**
   * The custom animal, or -1
   */
  customAvId: Field.int32(),
}) {}

/**
 * The player's own avatars
 * @class
 */
export class OwnAvatarListOutgoing extends SmartFox.xt(Outgoing.AvatarList, {
  /**
   * The player's username
   */
  userName: Field.string(),
  /**
   * Which avatar slots they can use
   */
  slotFlags: unsigned,
  /**
   * The player's uuid
   */
  uuid: Field.string(),
  /**
   * Their avatars
   */
  avatars: Field.list(Field.packet(ListedAvatar)),
}) {}

/**
 * Someone else's avatars
 * @class
 */
export class AvatarListOutgoing extends SmartFox.xt(Outgoing.AvatarList, {
  /**
   * Whose avatars
   */
  userName: Field.string(),
  /**
   * Their avatar ids
   */
  perUserAvIds: Field.list(Field.int32()),
}) {}
