import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { MasterpieceRepository } from '@peck/database'
import { MasterpiecesIncoming, MasterpiecesOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * The board size
 */
const BOARD_SIZE = 10

/**
 * Sends the party board's masterpieces
 * @class
 */
@injectable()
@signedIn
export class MasterpiecesHandler {
  /**
   * Keeps masterpieces
   */
  private readonly masterpieces = inject<MasterpieceRepository>(
    MasterpieceRepository,
  )

  /**
   * Sends the newest masterpieces
   * @param session who sent it
   * @param packet the board request
   */
  @Guards.limit(3, 5_000)
  @on<MasterpiecesIncoming>(MasterpiecesIncoming)
  public async list(
    session: Session<GameClient>,
    packet: MasterpiecesIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const pool = await this.masterpieces.newest(BOARD_SIZE)

    await client.send<MasterpiecesOutgoing>(
      MasterpiecesOutgoing.of({
        room: packet.room,
        pool,
      }),
    )
  }
}
