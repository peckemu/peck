import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { RoomChatOutgoing } from '../../chat/room/index.ts'
import { Outgoing } from '../../headers/index.ts'
import { unsigned } from '../../unsigned/index.ts'

/**
 * Bits saying which details follow an avatar
 */
export const AvatarDetails = {
  /**
   * The avatar itself
   */
  Plain: 3,
  /**
   * Its pet
   */
  Pet: 1 << 2,
  /**
   * The game it hosts
   */
  HostedGame: 1 << 10,
} as const

/**
 * A pet walking with an avatar
 * @class
 */
export class AppearingPet extends Packet.of({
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
  /**
   * The adoption time in seconds
   */
  createdTs: Field.int32(),
  /**
   * Its personality
   */
  personalityDefId: Field.int32(),
  /**
   * Its favourite toy
   */
  favoriteToyDefId: Field.int32(),
  /**
   * Its favourite food
   */
  favoriteFoodDefId: Field.int32(),
}) {}

/**
 * A game someone hosts, sent like the chat line
 */
const hostedGame = Field.transform<string, number>(Field.string(), {
  /**
   * The game the client was told about
   * @param wire the chat line
   */
  decode: (wire: string): number => Number(wire.split('|')[1]),
  /**
   * The game as a chat line
   * @param gameDefId the hosted game
   */
  encode: (gameDefId: number): string =>
    RoomChatOutgoing.hosting(true, gameDefId),
})

/**
 * An avatar appears in the room
 * @class
 */
export class AvatarJoinedOutgoing extends SmartFox.xt(Outgoing.AvatarJoined, {
  /**
   * The player's session id
   */
  userId: Field.int32(),
  /**
   * Where it stands across
   */
  x: Field.int32(),
  /**
   * Where it stands down
   */
  y: Field.int32(),
  /**
   * Its idle animation
   */
  animation: Field.uint32(),
  /**
   * The player's username
   */
  userName: Field.string(),
  /**
   * The player's uuid
   */
  uuid: Field.string(),
  /**
   * Its id among the player's avatars
   */
  perUserAvId: Field.int32(),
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
   * Its adventure level
   */
  questLevel: Field.int32(),
  /**
   * Whether the username can be shown
   */
  userNameModerated: Field.default(Field.int32(), 1),
  /**
   * Days since the player last logged in
   */
  daysSinceLastLogin: Field.default(Field.int32(), 0),
  /**
   * Which details follow
   */
  details: Field.int32(),
  /**
   * The player's account type
   */
  accountType: Field.int32(),
  /**
   * The player's name bar
   */
  nameBar: Field.int32(),
  /**
   * Its pet, or null
   */
  pet: Field.optional(Field.packet(AppearingPet)),
  /**
   * The game it hosts, or null
   */
  hostedGame: Field.optional(hostedGame),
}) {}
