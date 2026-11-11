import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { SilenceIncoming, SilenceOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { ModerationTools } from '../tools/index.ts'

/**
 * Silences a player
 * @class
 */
@injectable()
@signedIn
export class SilenceHandler {
  /**
   * The staff tools
   */
  private readonly tools = inject<ModerationTools>(ModerationTools)

  /**
   * Silences the player
   * @param session who sent it
   * @param packet who to silence
   */
  @Guards.limit(10, 10_000)
  @on<SilenceIncoming>(SilenceIncoming)
  public async silence(
    session: Session<GameClient>,
    packet: SilenceIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const target = await this.tools.find(packet.userName)
    const refusal = await this.tools.refusal(player, target)
    if (refusal !== null || !target) {
      client.log.warn({ refusal }, 'silence refused')
      return client.send<SilenceOutgoing>(SilenceOutgoing.refused(packet.room))
    }

    const done = await this.tools.mute(
      player,
      target,
      packet.duration,
      packet.reasonId,
      packet.note,
    )

    await client.send<SilenceOutgoing>(
      done
        ? SilenceOutgoing.done(packet.room)
        : SilenceOutgoing.refused(packet.room),
    )
  }
}
