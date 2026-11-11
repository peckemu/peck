import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { Adventures } from '@peck/game'
import { QuestCancelOutgoing, QuestKickIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'
import { QuestRunner } from '../runner/index.ts'

/**
 * Kicks a player from a private lobby
 * @class
 */
@injectable()
@signedIn
export class QuestKickHandler {
  /**
   * Everyone connected
   */
  private readonly clients = inject<ClientManager>(ClientManager)

  /**
   * Every adventure being played
   */
  private readonly adventures = inject<Adventures>(Adventures)

  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Takes the player out of the host's lobby
   * @param session the host
   * @param packet who gets kicked
   */
  @on<QuestKickIncoming>(QuestKickIncoming)
  public async kick(
    session: Session<GameClient>,
    packet: QuestKickIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.adventures.hostedBy(player.gameId)
    const kicked = this.clients.byUsername(packet.userName)
    const target = kicked?.player
    if (!adventure || adventure.started || !kicked || !target) return
    if (target === player || this.adventures.of(target.gameId) !== adventure) {
      return
    }

    this.adventures.leave(target.gameId)
    await kicked.send<QuestCancelOutgoing>(QuestCancelOutgoing.of({ room: -1 }))
    await this.runner.tellLobby(adventure)
  }
}
