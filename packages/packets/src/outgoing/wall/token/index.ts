import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A wall's token
 * @class
 */
export class WallTokenOutgoing extends SmartFox.xt(Outgoing.WallToken, {
  /**
   * Whether there is a token
   */
  result: Field.string(),
  /**
   * The token
   */
  token: Field.string(),
  /**
   * Whether the player can read
   */
  read: Field.string(),
  /**
   * Whether the player can post
   */
  write: Field.string(),
  /**
   * Whose wall
   */
  userName: Field.string(),
}) {
  /**
   * Gives a wall's token
   * @param room The room
   * @param token The token
   * @param write Whether the player may post
   * @param userName Whose wall
   * @returns The packet
   */
  public static given(
    room: number,
    token: string,
    write: boolean,
    userName: string,
  ): WallTokenOutgoing {
    return WallTokenOutgoing.of({
      room,
      result: '1',
      token,
      read: '1',
      write: write ? '1' : '0',
      userName,
    })
  }

  /**
   * Refuses a wall's token
   * @param room The room
   * @param userName Whose wall
   * @returns The packet
   */
  public static refused(room: number, userName: string): WallTokenOutgoing {
    return WallTokenOutgoing.of({
      room,
      result: '0',
      token: '',
      read: '0',
      write: '1',
      userName,
    })
  }
}
