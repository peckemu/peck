import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { MasterpieceRepository } from '@peck/database'
import {
  MasterpieceCreatorIncoming,
  MasterpieceCreatorOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Names who painted a masterpiece
 * @class
 */
@injectable()
@signedIn
export class MasterpieceCreatorHandler {
  /**
   * Keeps masterpieces
   */
  private readonly masterpieces = inject<MasterpieceRepository>(
    MasterpieceRepository,
  )

  /**
   * Sends the painter's name
   * @param session who sent it
   * @param packet the masterpiece they asked about
   */
  @Guards.limit(10, 5_000)
  @on<MasterpieceCreatorIncoming>(MasterpieceCreatorIncoming)
  public async find(
    session: Session<GameClient>,
    packet: MasterpieceCreatorIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const creatorName = await this.masterpieces.creator(
      packet.uniqueImageId,
      client.playing.gameId,
    )

    session.send(
      MasterpieceCreatorOutgoing.of({
        room: packet.room,
        creatorName,
      }),
    )
  }
}
