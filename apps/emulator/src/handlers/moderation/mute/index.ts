import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { MuteIncoming, MuteOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { ModerationTools } from '../tools/index.ts'

/**
 * Mutes a player
 * @class
 */
@injectable()
@signedIn
export class MuteHandler {
  /**
   * The staff tools
   */
  private readonly tools = inject<ModerationTools>(ModerationTools)

  /**
   * Mutes the player
   * @param session who sent it
   * @param packet who to mute
   */
  @Guards.limit(10, 10_000)
  @on<MuteIncoming>(MuteIncoming)
  public async mute(
    session: Session<GameClient>,
    packet: MuteIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const target = await this.tools.find(packet.userName)
    const refusal = await this.tools.refusal(player, target)
    if (refusal !== null || !target) {
      client.log.warn({ refusal }, 'mute refused')
      return client.send<MuteOutgoing>(MuteOutgoing.refused(packet.room))
    }

    const done = await this.tools.mute(
      player,
      target,
      packet.duration,
      0,
      packet.note,
    )

    await client.send<MuteOutgoing>(
      done ? MuteOutgoing.done(packet.room) : MuteOutgoing.refused(packet.room),
    )
  }
}
