import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Why a join was refused
 */
export const RoomJoinError = {
  /**
   * The room doesn't exist
   */
  NoSuchRoom: 'RDNE',

  /**
   * The room is full
   */
  Full: 'This room is currently full',

  /**
   * The den is locked
   */
  DenLocked: 'DP',

  /**
   * There is no such den
   */
  DenGone: 'DG',

  /**
   * The den is in the ocean
   */
  DenOcean: 'DJEE',

  /**
   * The den room is in the ocean
   */
  DenOceanChange: 'DJEC',

  /**
   * The room is on another node
   */
  OtherNode: 'N',
} as const

/**
 * Why a join was refused
 */
export type RoomJoinError = (typeof RoomJoinError)[keyof typeof RoomJoinError]

/**
 * A room joined
 */
export type JoinedRoom = {
  /**
   * The instance's name
   */
  readonly name: string

  /**
   * The instance's id
   */
  readonly id: number

  /**
   * How many are in it
   */
  readonly users: number

  /**
   * How many it holds
   */
  readonly capacity: number

  /**
   * The name shown on the HUD
   */
  readonly displayName: string

  /**
   * The HUD string, or 0
   */
  readonly displayNameId: number

  /**
   * The avatar the player uses
   */
  readonly perUserAvId: number

  /**
   * Whether it is a den
   */
  readonly den?: boolean

  /**
   * The player's pet, or 0
   */
  readonly activePetInvId?: number

  /**
   * The room's song, or 0
   */
  readonly song?: number

  /**
   * The shard, or null
   */
  readonly shard?: number | null

  /**
   * The minigame
   */
  readonly game?: {
    /**
     * Whether it is played inside the room
     */
    readonly subRoom: boolean

    /**
     * The most players watching
     */
    readonly maxSpectators: number
  }
}

/**
 * The room as the client sets it up
 * @class
 */
export class RoomJoinDetails extends Packet.of({
  /**
   * The instance's name
   */
  name: Field.string(),
  /**
   * The instance's id
   */
  id: Field.int32(),
  /**
   * How many are in it
   */
  users: Field.int32(),
  /**
   * How many it holds
   */
  maxUsers: Field.int32(),
  /**
   * How many are watching
   */
  spectators: Field.default(Field.int32(), 0),
  /**
   * The most players watching
   */
  maxSpectators: Field.int32(),
  /**
   * Whether it's private
   */
  private: Field.default(Field.boolean(), false),
  /**
   * Whether it's a game
   */
  game: Field.boolean(),
  /**
   * Whether it's limbo
   */
  limbo: Field.default(Field.boolean(), false),
  /**
   * Whether an empty room closes
   */
  temporary: Field.boolean(),
  /**
   * Whether it's played inside the room
   */
  subRoom: Field.boolean(),
  /**
   * The name shown on the HUD
   */
  displayName: Field.string(),
  /**
   * The HUD string, or 0
   */
  displayNameId: Field.int32(),
  /**
   * The avatar the player uses
   */
  perUserAvId: Field.int32(),
  /**
   * The player's pet, or 0
   */
  activePetInvId: Field.int32(),
  /**
   * The room's language
   */
  language: Field.default(Field.int32(), 0),
  /**
   * The room's song, or 0
   */
  song: Field.int32(),
  /**
   * The shard, or null
   */
  shard: Field.default(Field.optional(Field.int32()), null),
}) {}

/**
 * Why the player couldn't join
 * @class
 */
export class RoomJoinRefusal extends Packet.of({
  /**
   * The error
   */
  error: Field.string(),
  /**
   * What it's about, or null
   */
  subject: Field.default(Field.optional(Field.string()), null),
}) {}

/**
 * Whether the player joined a room
 * @class
 */
export class RoomJoinOutgoing extends SmartFox.xt(Outgoing.RoomJoin, {
  /**
   * Whether the player joined
   */
  joined: Field.boolean(),
  /**
   * The room, or null
   */
  details: Field.default(Field.optional(Field.packet(RoomJoinDetails)), null),
  /**
   * Why not, or null
   */
  refusal: Field.default(Field.optional(Field.packet(RoomJoinRefusal)), null),
}) {
  /**
   * Says the player joined a room
   * @param room The room joined
   * @returns The packet
   */
  public static joinedRoom(room: JoinedRoom): RoomJoinOutgoing {
    const temporary = room.den === true || room.game !== undefined

    return RoomJoinOutgoing.of({
      room: -1,
      joined: true,
      details: RoomJoinDetails.of({
        name: room.name,
        id: room.id,
        users: room.users,
        maxUsers: room.capacity,
        maxSpectators: room.game?.maxSpectators ?? 0,
        game: temporary,
        temporary,
        subRoom: room.game?.subRoom ?? false,
        displayName: room.displayName,
        displayNameId: room.displayNameId,
        perUserAvId: room.perUserAvId,
        activePetInvId: room.activePetInvId ?? 0,
        song: room.song ?? 0,
        shard: room.shard ?? null,
      }),
    })
  }

  /**
   * Says the player couldn't join
   * @param room The target room
   * @param error Why
   * @param subject The subject
   * @returns The packet
   */
  public static refused(
    room: number,
    error: RoomJoinError,
    subject?: string,
  ): RoomJoinOutgoing {
    return RoomJoinOutgoing.of({
      room,
      joined: false,
      refusal: RoomJoinRefusal.of({ error, subject: subject ?? null }),
    })
  }
}
