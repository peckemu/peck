import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { JamagramRepository } from '@peck/database'
import { JamagramListIncoming, JamagramListOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { JamagramMail } from '../mail/index.ts'

/**
 * Sends the player's Jam-a-Grams
 * @class
 */
@injectable()
@signedIn
export class JamagramListHandler {
  /**
   * Keeps Jam-a-Grams
   */
  private readonly jamagrams = inject<JamagramRepository>(JamagramRepository)

  /**
   * Delivers Jam-a-Grams
   */
  private readonly mail = inject<JamagramMail>(JamagramMail)

  /**
   * Sends the inbox
   * @param session who sent it
   * @param packet the inbox request
   */
  @Guards.limit(5, 5_000)
  @on<JamagramListIncoming>(JamagramListIncoming)
  public async list(
    session: Session<GameClient>,
    packet: JamagramListIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const inbox = await this.jamagrams.inbox(client.playing.gameId)
    const cards = inbox.map((card) => this.mail.show(card))

    await client.send<JamagramListOutgoing>(
      JamagramListOutgoing.of({
        room: packet.room,
        count: cards.length === 0 ? -1 : cards.length,
        cards,
      }),
    )
  }
}
