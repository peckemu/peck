import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'
import { switchedPet } from '../../pet/switch/index.ts'
import { unsigned } from '../../unsigned/index.ts'

/**
 * The animal a player switched to
 * @class
 */
export class SwitchedAvatar extends Packet.of({
  /**
   * The player's session id
   */
  userId: Field.int32(),
  /**
   * Its id among the player's avatars
   */
  perUserAvId: Field.int32(),
  /**
   * Its slot
   */
  avInvId: Field.int32(),
  /**
   * The custom animal, or -1
   */
  customAvId: Field.int32(),
  /**
   * The animal it is
   */
  avTypeId: Field.int32(),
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
}) {}

/**
 * The player switched animals
 * @class
 */
export class OwnAvatarSwitchOutgoing extends SmartFox.xt(
  Outgoing.AvatarSwitch,
  {
    /**
     * Whether it was switched
     */
    success: Field.default(Field.boolean(), true),
    /**
     * The new animal, or null
     */
    avatar: Field.optional(Field.packet(SwitchedAvatar)),
    /**
     * Its pet, 0 for none, or null
     */
    petInvId: Field.optional(Field.int32()),
    /**
     * Its adventure level, or null
     */
    questLevel: Field.optional(Field.int32()),
  },
) {
  /**
   * Says the switch was refused
   * @param room the room
   */
  public static refused(room: number): OwnAvatarSwitchOutgoing {
    return OwnAvatarSwitchOutgoing.of({
      room,
      success: false,
      avatar: null,
      petInvId: null,
      questLevel: null,
    })
  }
}

/**
 * Someone in the room switched animals
 * @class
 */
export class AvatarSwitchOutgoing extends SmartFox.xt(Outgoing.AvatarSwitch, {
  /**
   * Whether it was switched
   */
  success: Field.default(Field.boolean(), true),
  /**
   * The new animal
   */
  avatar: Field.packet(SwitchedAvatar),
  /**
   * Its pet, or null
   */
  pet: switchedPet,
  /**
   * Its adventure level
   */
  questLevel: Field.int32(),
}) {}
