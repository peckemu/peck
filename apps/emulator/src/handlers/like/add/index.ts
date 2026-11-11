import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { LikeRepository } from '@peck/database'
import { LikeIncoming, LikeOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { LikeTargets } from '../targets/index.ts'

/**
 * Likes a wall or a masterpiece
 * @class
 */
@injectable()
@signedIn
export class LikeHandler {
  /**
   * Keeps likes
   */
  private readonly likes = inject<LikeRepository>(LikeRepository)

  /**
   * Checks what can be liked
   */
  private readonly targets = inject<LikeTargets>(LikeTargets)

  /**
   * Keeps the like
   * @param session who sent it
   * @param packet what they like
   */
  @Guards.limit(10, 5_000)
  @on<LikeIncoming>(LikeIncoming)
  public async like(
    session: Session<GameClient>,
    packet: LikeIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const type = await this.targets.type(packet.resourceType, packet.resourceId)
    const liked = type
      ? await this.likes.like(type, packet.resourceId, client.playing.gameId)
      : false

    session.send(LikeOutgoing.of({ room: packet.room, result: liked ? 1 : 0 }))
  }
}
