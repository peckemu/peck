import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Why a minigame was refused
 */
export const MinigameRefusal = {
  /**
   * Needs a pet out
   */
  Pet: 'pf',

  /**
   * Not this animal
   */
  Animal: 'as',
} as const

export type MinigameRefusal =
  (typeof MinigameRefusal)[keyof typeof MinigameRefusal]

/**
 * Why a game turned the player away
 * @class
 */
export class MinigameJoinRefusal extends Packet.of({
  /**
   * The reason code
   */
  reason: Field.string(),
  /**
   * What it was about
   */
  value: Field.int32(),
}) {}

/**
 * Who is playing
 * @class
 */
export class MinigameJoinOutgoing extends SmartFox.xt(Outgoing.MinigameJoin, {
  /**
   * Why not, or null
   */
  refusal: Field.default(
    Field.optional(Field.packet(MinigameJoinRefusal)),
    null,
  ),
  /**
   * The players' session ids
   */
  userIds: SmartFox.rest(Field.int32()),
}) {
  /**
   * Refuses a game
   * @param room The target room
   * @param reason Why
   * @param value Its value
   * @returns The packet
   */
  public static refused(
    room: number,
    reason: MinigameRefusal,
    value: number,
  ): MinigameJoinOutgoing {
    return MinigameJoinOutgoing.of({
      room,
      refusal: MinigameJoinRefusal.of({ reason, value }),
      userIds: [],
    })
  }
}
