import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { ModerationRepository } from '@peck/database'
import { type Player } from '@peck/game'
import { ReportIncoming, ReportOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { type ModerationTarget, ModerationTools } from '../tools/index.ts'

/**
 * Reports a player
 * @class
 */
@injectable()
@signedIn
export class ReportHandler {
  /**
   * Keeps reports
   */
  private readonly moderation =
    inject<ModerationRepository>(ModerationRepository)

  /**
   * Finds players
   */
  private readonly tools = inject<ModerationTools>(ModerationTools)

  /**
   * Keeps the report
   * @param session who sent it
   * @param packet who they report and why
   */
  @Guards.limit(5, 60_000)
  @on<ReportIncoming>(ReportIncoming)
  public async report(
    session: Session<GameClient>,
    packet: ReportIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const reported = await this.tools.find(packet.userName)
    const refusal = this.refusal(player, reported)
    if (refusal !== null || !reported) {
      client.log.info({ refusal }, 'report refused')
      return client.send<ReportOutgoing>(ReportOutgoing.refused(packet.room))
    }

    await this.moderation.report({
      reporterGameId: player.gameId,
      reportedGameId: reported.gameId,
      reasonId: packet.reasonId,
      roomName: player.room?.name ?? '',
    })

    await client.send<ReportOutgoing>(ReportOutgoing.done(packet.room))
  }

  /**
   * Finds why a report can't be kept
   * @param player The player reporting
   * @param reported The player reported
   * @returns The reason, or null
   */
  private refusal(
    player: Player,
    reported: ModerationTarget | null,
  ): string | null {
    if (!reported) return 'no such player'
    if (reported.gameId === player.gameId) return 'own player'

    return null
  }
}
