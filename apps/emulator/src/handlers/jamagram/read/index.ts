import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { JamagramRepository } from '@peck/database'
import { JamagramReadIncoming, JamagramReadOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Opens a Jam-a-Gram
 * @class
 */
@injectable()
@signedIn
export class JamagramReadHandler {
  /**
   * Keeps Jam-a-Grams
   */
  private readonly jamagrams = inject<JamagramRepository>(JamagramRepository)

  /**
   * Marks the card read
   * @param session who sent it
   * @param packet the card they opened
   */
  @Guards.limit(20, 5_000)
  @on<JamagramReadIncoming>(JamagramReadIncoming)
  public async read(
    session: Session<GameClient>,
    packet: JamagramReadIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const read = await this.jamagrams.read(
      client.playing.gameId,
      packet.messageId,
    )

    session.send(
      JamagramReadOutgoing.of({
        room: packet.room,
        messageId: packet.messageId,
        result: read ? 1 : 0,
      }),
    )
  }
}
