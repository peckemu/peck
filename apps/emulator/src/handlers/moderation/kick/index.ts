import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { KickIncoming, KickOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { ModerationTools } from '../tools/index.ts'

/**
 * Kicks a player
 * @class
 */
@injectable()
@signedIn
export class KickHandler {
  /**
   * The staff tools
   */
  private readonly tools = inject<ModerationTools>(ModerationTools)

  /**
   * Kicks the player
   * @param session who sent it
   * @param packet who to kick
   */
  @Guards.limit(10, 10_000)
  @on<KickIncoming>(KickIncoming)
  public async kick(
    session: Session<GameClient>,
    packet: KickIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const target = await this.tools.find(packet.userName)
    const refusal = await this.tools.refusal(player, target)
    if (refusal !== null || !target) {
      client.log.warn({ refusal }, 'kick refused')
      return client.send<KickOutgoing>(KickOutgoing.refused(packet.room))
    }

    const kicked = await this.tools.kick(player, target, packet.note)

    await client.send<KickOutgoing>(
      kicked
        ? KickOutgoing.done(packet.room)
        : KickOutgoing.refused(packet.room),
    )
  }
}
