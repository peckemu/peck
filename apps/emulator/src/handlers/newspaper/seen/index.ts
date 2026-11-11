import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { PlayerRepository } from '@peck/database'
import { NewspaperSeenIncoming, NewspaperSeenOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Marks a newspaper page seen
 * @class
 */
@injectable()
@signedIn
export class NewspaperSeenHandler {
  /**
   * The players
   */
  private readonly players = inject<PlayerRepository>(PlayerRepository)

  /**
   * Marks a page as seen
   * @param session who sent it
   * @param packet the issue they read
   */
  @on<NewspaperSeenIncoming>(NewspaperSeenIncoming)
  public async seen(
    session: Session<GameClient>,
    packet: NewspaperSeenIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const seenTs = Math.floor(Date.now() / 1000)

    player.newspapersSeen.set(packet.defId, seenTs)
    await this.players.seeNewspaper(player.gameId, packet.defId, seenTs)

    await client.send<NewspaperSeenOutgoing>(
      NewspaperSeenOutgoing.of({
        room: packet.room,
        defId: packet.defId,
        timeSeen: seenTs,
      }),
    )
  }
}
