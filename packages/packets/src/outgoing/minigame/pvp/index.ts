import { Field, Packet } from '@netifyjs/protocol'
import { PvpAction } from '@peck/shared'

import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The player asking for a game
 * @class
 */
export class PvpInviter extends Packet.of({
  /**
   * Their username
   */
  userName: Field.string(),
  /**
   * Whether their name can be shown
   */
  nameVisible: Field.boolean(),
}) {}

/**
 * A two player game asked for or turned down
 * @class
 */
export class MinigamePvpOutgoing extends SmartFox.xt(Outgoing.MinigamePvp, {
  /**
   * The game
   */
  gameDefId: Field.int32(),
  /**
   * Whether it is asked or turned down
   */
  action: Field.int32(),
  /**
   * Who asks, or null
   */
  inviter: Field.default(Field.optional(Field.packet(PvpInviter)), null),
}) {
  /**
   * Asks a player to a game
   * @param gameDefId The game
   * @param userName The player asking
   * @param nameVisible Whether their name can be shown
   * @returns The packet
   */
  public static invite(
    gameDefId: number,
    userName: string,
    nameVisible: boolean,
  ): MinigamePvpOutgoing {
    return MinigamePvpOutgoing.of({
      room: -1,
      gameDefId,
      action: PvpAction.Ask,
      inviter: PvpInviter.of({ userName, nameVisible }),
    })
  }

  /**
   * Turns a game down
   * @param gameDefId The game
   * @returns The packet
   */
  public static refused(gameDefId: number): MinigamePvpOutgoing {
    return MinigamePvpOutgoing.of({
      room: -1,
      gameDefId,
      action: PvpAction.Refuse,
    })
  }
}
