import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { type Player } from '@peck/game'
import { InvisibleIncoming, InvisibleOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { BuddyService } from '../../../cluster/buddies/index.ts'
import { GameClient } from '../../../clients/client/index.ts'
import { ModerationTools } from '../tools/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'

/**
 * Hides or shows a moderator
 * @class
 */
@injectable()
@signedIn
export class InvisibleHandler {
  /**
   * The staff tools
   */
  private readonly tools = inject<ModerationTools>(ModerationTools)

  /**
   * The sessions
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * The buddy service
   */
  private readonly buddies = inject<BuddyService>(BuddyService)

  /**
   * Hides or shows the moderator
   * @param session who sent it
   * @param packet whether to hide
   */
  @Guards.limit(5, 5_000)
  @on<InvisibleIncoming>(InvisibleIncoming)
  public async toggle(
    session: Session<GameClient>,
    packet: InvisibleIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    if (!(await this.tools.allowed(player))) {
      client.log.warn('invisible mode refused')
      return
    }

    if (packet.visible === true) await this.appear(client, player, packet)
    else await this.vanish(client, player)

    await this.tools.hidden(player)
    await this.buddies.place(client)
    await client.send<InvisibleOutgoing>(
      InvisibleOutgoing.of({ room: packet.room, invisible: player.invisible }),
    )
  }

  /**
   * Hides the moderator
   * @param session The moderator's session
   * @param player The moderator
   */
  private async vanish(session: GameClient, player: Player): Promise<void> {
    await this.sessions.hide(session)

    player.invisible = true
  }

  /**
   * Shows the moderator
   * @param session The moderator's session
   * @param player The moderator
   * @param packet The packet
   */
  private async appear(
    session: GameClient,
    player: Player,
    packet: InvisibleIncoming,
  ): Promise<void> {
    player.invisible = false
    if (packet.x !== null && packet.y !== null) {
      player.position = { x: packet.x, y: packet.y }
    }
    if (packet.animation !== null) player.animation = packet.animation

    if (player.room) await this.sessions.show(session)
  }
}
