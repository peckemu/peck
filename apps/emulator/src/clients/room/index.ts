import { type OutgoingPacket } from '@peck/protocol'

import { type GameClient } from '../../clients/client/index.ts'
import { type ClientManager } from '../../clients/manager/index.ts'

/**
 * Who a room send leaves out
 */
export type RoomSendOptions = {
  /**
   * Leaves the sender out
   */
  readonly exceptSelf?: boolean
}

/**
 * The player's room
 * @class
 */
export class Room {
  /**
   * The room id
   */
  public readonly id: number

  /**
   * The acting player
   */
  private readonly self: GameClient

  /**
   * Every open session
   */
  private readonly sessions: ClientManager

  /**
   * Creates a view of the player's room
   * @param self The acting player
   * @param sessions Every open session
   */
  public constructor(self: GameClient, sessions: ClientManager) {
    this.id = self.player?.roomId ?? -1
    this.self = self
    this.sessions = sessions
  }

  /**
   * The sessions in the room
   */
  public get members(): GameClient[] {
    return this.sessions.inRoom(this.id)
  }

  /**
   * Sends a packet to the room
   * @param packet what everyone gets
   * @param options who to leave out
   */
  public send<T extends OutgoingPacket>(
    packet: T,
    options: RoomSendOptions = {},
  ): Promise<void> {
    return this.sessions.broadcast<T>(
      this.id,
      packet,
      options.exceptSelf ? this.self : undefined,
    )
  }
}
