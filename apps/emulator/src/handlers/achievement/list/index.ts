import { inject, injectable } from '@needle-di/core'
import { AchievementRepository } from '@peck/database'
import { AchievementsIncoming, AchievementsOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Lists a player's achievements
 * @class
 */
@injectable()
@signedIn
export class AchievementsHandler {
  /**
   * Keeps achievements
   */
  private readonly achievements = inject<AchievementRepository>(
    AchievementRepository,
  )

  /**
   * Sends the achievements
   * @param session who sent it
   * @param packet whose achievements
   */
  @Guards.limit(10, 10_000)
  @on<AchievementsIncoming>(AchievementsIncoming)
  public async list(
    session: Session<GameClient>,
    packet: AchievementsIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const achievements = await this.achievements.of(packet.userName)

    await client.send<AchievementsOutgoing>(
      AchievementsOutgoing.of({
        room: -1,
        userName: packet.userName,
        achievements: achievements ?? [],
      }),
    )
  }
}
