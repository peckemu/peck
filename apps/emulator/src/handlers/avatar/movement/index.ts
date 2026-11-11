import { inject, injectable } from '@needle-di/core'
import {
  MovementIncoming,
  MovementOutgoing,
  RoomChatOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { AwayState } from '@peck/shared'
import { on, type Session } from '@netifyjs/protocol'

import { ClientManager } from '../../../clients/manager/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Moves the player
 * @class
 */
@injectable()
@signedIn
export class MovementHandler {
  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Moves the player
   * @param session who sent it
   * @param packet where they went
   */
  @on<MovementIncoming>(MovementIncoming)
  public async move(
    session: Session<GameClient>,
    packet: MovementIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    player.move(packet.points, packet.animation)

    if (!player.shown && player.avatar) return this.sessions.show(client)

    const room = this.sessions.roomOf(client)
    if (player.away === AwayState.Away) {
      player.away = AwayState.Back
      await room.send<RoomChatOutgoing>(
        RoomChatOutgoing.away(packet.room, player.id, AwayState.Back),
      )
    }

    await room.send<MovementOutgoing>(
      MovementOutgoing.of({
        avatars: [
          {
            userId: player.id,
            path: packet.points,
            teleport: packet.immediate,
          },
        ],
        room: packet.room,
      }),
      { exceptSelf: true },
    )
  }
}
