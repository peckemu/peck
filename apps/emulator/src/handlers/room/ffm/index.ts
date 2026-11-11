import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { RoomManager } from '@peck/game'
import {
  FirstFiveMinutesIncoming,
  FirstFiveMinutesOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * The first five minutes room prefix
 */
const PREFIX = 'ffm'

/**
 * Says whether the first five minutes room is ready
 * @class
 */
@injectable()
@signedIn
export class FirstFiveMinutesHandler {
  /**
   * Every room and its instances
   */
  private readonly rooms = inject<RoomManager>(RoomManager)

  /**
   * Finds the player's tour room
   * @param session the new player
   * @param packet the room waiting on the tour
   */
  @Guards.limit(3, 10_000)
  @on<FirstFiveMinutesIncoming>(FirstFiveMinutesIncoming)
  public async tour(
    session: Session<GameClient>,
    packet: FirstFiveMinutesIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const name = `${PREFIX}${player.username}`
    const ready = player.avatar !== null && this.rooms.template(name) !== null
    if (!ready) client.log.info({ room: name }, 'no first five minutes room')

    await client.send<FirstFiveMinutesOutgoing>(
      FirstFiveMinutesOutgoing.of({ room: packet.room, ready: ready ? 1 : 0 }),
    )
  }
}
