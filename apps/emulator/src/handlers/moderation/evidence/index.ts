import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { ModerationRepository } from '@peck/database'
import { type Player } from '@peck/game'
import { ReportEvidenceIncoming, ReportEvidenceOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { type ModerationTarget, ModerationTools } from '../tools/index.ts'

/**
 * The longest data
 */
const LONGEST = 64

/**
 * Reports a player with evidence
 * @class
 */
@injectable()
@signedIn
export class ReportEvidenceHandler {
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
   * @param packet the evidence they sent
   */
  @Guards.limit(5, 60_000)
  @on<ReportEvidenceIncoming>(ReportEvidenceIncoming)
  public async attach(
    session: Session<GameClient>,
    packet: ReportEvidenceIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const reported = await this.tools.find(packet.userName)
    const refusal = this.refusal(packet, player, reported)
    if (refusal !== null || !reported) {
      client.log.info({ refusal }, 'report refused')
      return client.send<ReportEvidenceOutgoing>(
        ReportEvidenceOutgoing.refused(packet.room),
      )
    }

    await this.moderation.report({
      reporterGameId: player.gameId,
      reportedGameId: reported.gameId,
      reasonId: packet.reasonId,
      dataType: packet.dataType,
      data: packet.data,
      roomName: player.room?.name ?? '',
    })

    await client.send<ReportEvidenceOutgoing>(
      ReportEvidenceOutgoing.done(packet.room),
    )
  }

  /**
   * Finds why a report can't be kept
   * @param packet The packet
   * @param player The player reporting
   * @param reported The player reported
   * @returns The reason, or null
   */
  private refusal(
    packet: ReportEvidenceIncoming,
    player: Player,
    reported: ModerationTarget | null,
  ): string | null {
    if (!reported) return 'no such player'
    if (reported.gameId === player.gameId) return 'own player'
    if (packet.data.length > LONGEST) return 'data too long'

    return null
  }
}
