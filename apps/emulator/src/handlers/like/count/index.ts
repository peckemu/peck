import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { LikeRepository } from '@peck/database'
import { LikesIncoming, LikesOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { LikeTargets } from '../targets/index.ts'

/**
 * Sends a like count
 * @class
 */
@injectable()
@signedIn
export class LikesHandler {
  /**
   * Keeps likes
   */
  private readonly likes = inject<LikeRepository>(LikeRepository)

  /**
   * Checks what can be liked
   */
  private readonly targets = inject<LikeTargets>(LikeTargets)

  /**
   * Sends the count
   * @param session who sent it
   * @param packet what they want the likes of
   */
  @Guards.limit(10, 5_000)
  @on<LikesIncoming>(LikesIncoming)
  public async count(
    session: Session<GameClient>,
    packet: LikesIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const type = await this.targets.type(packet.resourceType, packet.resourceId)
    const likes = type
      ? await this.likes.of(type, packet.resourceId, client.playing.gameId)
      : null

    session.send(
      LikesOutgoing.of({
        room: packet.room,
        result: likes ? 1 : 0,
        liked: likes?.liked ? 1 : 0,
        count: likes?.count ?? 0,
      }),
    )
  }
}
