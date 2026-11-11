import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { JamagramRepository } from '@peck/database'
import { JamagramDeleteIncoming, JamagramDeleteOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { JamagramMail } from '../mail/index.ts'

/**
 * Deletes a Jam-a-Gram
 * @class
 */
@injectable()
@signedIn
export class JamagramDeleteHandler {
  /**
   * Keeps Jam-a-Grams
   */
  private readonly jamagrams = inject<JamagramRepository>(JamagramRepository)

  /**
   * Delivers Jam-a-Grams
   */
  private readonly mail = inject<JamagramMail>(JamagramMail)

  /**
   * Deletes a card
   * @param session who sent it
   * @param packet the card to throw away
   */
  @Guards.limit(20, 5_000)
  @on<JamagramDeleteIncoming>(JamagramDeleteIncoming)
  public async delete(
    session: Session<GameClient>,
    packet: JamagramDeleteIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const { deleted, returned } = await this.jamagrams.remove(
      client.playing.gameId,
      [packet.messageId],
    )

    for (const { gameId, ...gift } of returned) {
      await this.mail.publish({ type: 'jamagram-gift', to: gameId, gift })
    }

    await client.send<JamagramDeleteOutgoing>(
      JamagramDeleteOutgoing.of({
        room: packet.room,
        result: deleted.length > 0 ? 1 : 0,
        count: deleted.length,
        ids: deleted,
      }),
    )
  }
}
