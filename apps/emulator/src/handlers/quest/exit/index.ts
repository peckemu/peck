import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { QuestExitIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { QuestRunner } from '../runner/index.ts'

/**
 * Leaves an adventure
 * @class
 */
@injectable()
@signedIn
export class QuestExitHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Takes the player out of their adventure
   * @param session who is leaving
   * @param packet how they left
   */
  @on<QuestExitIncoming>(QuestExitIncoming)
  public async exit(
    session: Session<GameClient>,
    packet: QuestExitIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    await this.runner.exit(client, packet.exitType)
  }
}
