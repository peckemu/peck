import { DenRoomsIncoming, DenRoomsOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Lists the player's den rooms
 * @class
 */
@injectable()
@signedIn
export class DenRoomsHandler {
  /**
   * Sends the den rooms
   * @param session who sent it
   * @param packet the rooms request
   */
  @on<DenRoomsIncoming>(DenRoomsIncoming)
  public async rooms(
    session: Session<GameClient>,
    packet: DenRoomsIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    await client.send<DenRoomsOutgoing>(
      DenRoomsOutgoing.of({ room: packet.room, rooms: player.denRooms }),
    )
  }
}
