import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { BanIncoming, BanOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { ModerationTools } from '../tools/index.ts'

/**
 * Bans a player
 * @class
 */
@injectable()
@signedIn
export class BanHandler {
  /**
   * The staff tools
   */
  private readonly tools = inject<ModerationTools>(ModerationTools)

  /**
   * Bans the player
   * @param session who sent it
   * @param packet who to ban
   */
  @Guards.limit(10, 10_000)
  @on<BanIncoming>(BanIncoming)
  public async ban(
    session: Session<GameClient>,
    packet: BanIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const target = await this.tools.find(packet.userName)
    const refusal = await this.tools.refusal(player, target)
    if (refusal !== null || !target) {
      client.log.warn({ refusal }, 'ban refused')
      return client.send<BanOutgoing>(BanOutgoing.refused(packet.room))
    }

    await this.tools.ban(
      player,
      target,
      packet.duration,
      packet.reasonId,
      packet.note,
    )

    await client.send<BanOutgoing>(BanOutgoing.done(packet.room))
  }
}
