import { inject, injectable } from '@needle-di/core'
import { PlayerRepository } from '@peck/database'
import { AvatarPendingFlagIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { PendingFlag } from '@peck/shared'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * The bit the client may set
 */
const CLIENT_FLAG = 0

/**
 * Sets a pending flag
 * @class
 */
@injectable()
@signedIn
export class AvatarPendingFlagHandler {
  /**
   * The players
   */
  private readonly players = inject<PlayerRepository>(PlayerRepository)

  /**
   * Sets the flag and keeps it
   * @param session who sent it
   * @param packet the flag to set
   */
  @Guards.limit(3, 5_000)
  @on<AvatarPendingFlagIncoming>(AvatarPendingFlagIncoming)
  public async flag(
    session: Session<GameClient>,
    packet: AvatarPendingFlagIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const refusal = this.refusal(packet.flag)
    if (refusal !== null) {
      client.log.info({ flag: packet.flag, refusal }, 'pending flag refused')
      return
    }

    player.pendingFlags |= PendingFlag.FirstFiveMinutes
    await this.players.flag(player.gameId, player.pendingFlags)
  }

  /**
   * Finds why a flag can't be set
   * @param flag The flag's bit
   * @returns The reason, or null
   */
  private refusal(flag: number): string | null {
    if (flag !== CLIENT_FLAG) return 'only the server sets it'

    return null
  }
}
