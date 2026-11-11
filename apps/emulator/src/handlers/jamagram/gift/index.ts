import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { JamagramRepository } from '@peck/database'
import { JamagramGiftIncoming, JamagramGiftOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { JamagramMail } from '../mail/index.ts'

/**
 * Accepts or returns a Jam-a-Gram's gift
 * @class
 */
@injectable()
@signedIn
export class JamagramGiftHandler {
  /**
   * Keeps Jam-a-Grams
   */
  private readonly jamagrams = inject<JamagramRepository>(JamagramRepository)

  /**
   * Delivers Jam-a-Grams
   */
  private readonly mail = inject<JamagramMail>(JamagramMail)

  /**
   * Moves a gift
   * @param session who sent it
   * @param packet the card holding the gift
   */
  @Guards.limit(10, 5_000)
  @on<JamagramGiftIncoming>(JamagramGiftIncoming)
  public async gift(
    session: Session<GameClient>,
    packet: JamagramGiftIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const keep = packet.accept === 1

    const moved = await this.jamagrams.answer(
      player.gameId,
      packet.messageId,
      keep,
    )
    if (moved) {
      const { gameId, ...gift } = moved

      if (keep) await this.mail.give(client, player, gift)
      else await this.mail.publish({ type: 'jamagram-gift', to: gameId, gift })
    }

    session.send(
      JamagramGiftOutgoing.of({
        room: packet.room,
        messageId: packet.messageId,
        result: moved ? 1 : 0,
      }),
    )
  }
}
