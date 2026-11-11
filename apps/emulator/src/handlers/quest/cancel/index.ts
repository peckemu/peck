import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { QuestCancelIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { QuestRunner } from '../runner/index.ts'

/**
 * Leaves an adventure lobby
 * @class
 */
@injectable()
@signedIn
export class QuestCancelHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Takes the player out of their lobby
   * @param session who is leaving
   */
  @on<QuestCancelIncoming>(QuestCancelIncoming)
  public async cancel(session: Session<GameClient>): Promise<void> {
    const client = GameClient.of(session)
    await this.runner.leaveLobby(client)
  }
}
