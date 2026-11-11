import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Where a buddy is
 * @class
 */
export class BuddyWhereOutgoing extends SmartFox.xt(Outgoing.BuddyWhere, {
  /**
   * Their room
   */
  roomName: Field.string(),
  /**
   * The room's name shown
   */
  displayName: Field.string(),
  /**
   * The room's name string id, or 0
   */
  displayNameId: Field.int32(),
  /**
   * Whether the room is closed
   */
  locked: Field.int32(),
}) {
  /**
   * Sends a buddy's location
   * @param room The target room
   * @param roomName Their room
   * @param displayName The room's name shown
   * @param displayNameId The room's name string id, or 0
   * @returns The packet
   */
  public static at(
    room: number,
    roomName: string,
    displayName: string,
    displayNameId: number,
  ): BuddyWhereOutgoing {
    return BuddyWhereOutgoing.of({
      room,
      roomName,
      displayName,
      displayNameId,
      locked: 0,
    })
  }

  /**
   * Says the buddy isn't playing
   * @param room The target room
   * @returns The packet
   */
  public static nowhere(room: number): BuddyWhereOutgoing {
    return BuddyWhereOutgoing.at(room, '', '', 0)
  }
}
