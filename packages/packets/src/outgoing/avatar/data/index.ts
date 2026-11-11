import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'
import { unsigned } from '../../unsigned/index.ts'

/**
 * How a pet looks next to its avatar
 * @class
 */
export class PetLook extends Packet.of({
  /**
   * Its look
   */
  lBits: unsigned,
  /**
   * Extra traits
   */
  uBits: unsigned,
  /**
   * Unused look bits
   */
  eBits: unsigned,
  /**
   * Its name
   */
  name: Field.string(),
}) {}

/**
 * What goes out for an avatar with no pet
 */
const NO_PET = PetLook.of({ lBits: 0, uBits: 0, eBits: 0, name: '' })

/**
 * An avatar's pet, or zeros and an empty name
 */
export const shownPet = Field.default(
  Field.transform<PetLook, PetLook | null>(Field.packet(PetLook), {
    /**
     * The pet the client was sent
     * @param wire its look
     */
    decode: (wire: PetLook): PetLook | null =>
      wire.lBits === 0 && wire.name === '' ? null : wire,
    /**
     * The pet, or the empty look
     * @param pet the pet, or null
     */
    encode: (pet: PetLook | null): PetLook => pet ?? NO_PET,
  }),
  null,
)

/**
 * What every avatar data packet starts with
 */
const avatarDataFields = {
  /**
   * The player's username
   */
  userName: Field.string(),
  /**
   * The player's uuid
   */
  uuid: Field.string(),
  /**
   * The player's name bar
   */
  nameBar: Field.int32(),
  /**
   * Land 0 or ocean 1
   */
  enviroType: Field.default(Field.int32(), 0),
  /**
   * Whether the username can be shown
   */
  userNameModerated: Field.default(Field.int32(), 1),
  /**
   * Seconds left hosting a party
   */
  partyTime: Field.default(Field.int32(), 0),
  /**
   * Days since the player last logged in
   */
  daysSinceLastLogin: Field.default(Field.int32(), 0),
  /**
   * Its id among the player's avatars
   */
  perUserAvId: Field.int32(),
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
  color1: Field.uint32(),
  /**
   * Its second colour
   */
  color2: Field.uint32(),
  /**
   * Its third colour
   */
  color3: Field.uint32(),
  /**
   * Its name
   */
  avName: Field.string(),
  /**
   * Its adventure level
   */
  questLevel: Field.int32(),
} as const

/**
 * Someone else's avatar
 * @class
 */
export class AvatarDataOutgoing extends SmartFox.xt(Outgoing.AvatarData, {
  ...avatarDataFields,
  /**
   * Its pet, or null
   */
  pet: shownPet,
}) {}

/**
 * One of the player's own avatars
 * @class
 */
export class OwnAvatarDataOutgoing extends SmartFox.xt(Outgoing.AvatarData, {
  ...avatarDataFields,
  /**
   * Its slot
   */
  avInvId: Field.int32(),
  /**
   * The land pet, or 0
   */
  landPetInvId: Field.default(Field.int32(), 0),
  /**
   * The ocean pet, or 0
   */
  oceanPetInvId: Field.default(Field.int32(), 0),
  /**
   * Its base attack
   */
  attackBase: Field.default(Field.int32(), 0),
  /**
   * Its top attack
   */
  attackMax: Field.default(Field.int32(), 0),
  /**
   * Its base defence
   */
  defenseBase: Field.default(Field.int32(), 0),
  /**
   * Its top defence
   */
  defenseMax: Field.default(Field.int32(), 0),
  /**
   * Its base health
   */
  healthBase: Field.default(Field.int32(), 0),
}) {}
