import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { type Adventure, Adventures, type Player } from '@peck/game'
import {
  QuestJoinPrivateIncoming,
  QuestJoinPrivateOutgoing,
  QuestRefusal,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'
import { QuestRunner, type QuestRefused } from '../runner/index.ts'

/**
 * Joins a private adventure
 * @class
 */
@injectable()
@signedIn
export class QuestJoinPrivateHandler {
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
   * Puts the player in the host's lobby
   * @param session who is joining
   * @param packet the host to follow
   */
  @on<QuestJoinPrivateIncoming>(QuestJoinPrivateIncoming)
  public async joinPrivate(
    session: Session<GameClient>,
    packet: QuestJoinPrivateIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const host = this.clients.byUsername(packet.hostUserName)?.player ?? null
    const adventure = host ? this.adventures.hostedBy(host.gameId) : null
    const refused = this.refusal(player, host, adventure)
    if (refused || !adventure) {
      const [refusal, detail] = refused ?? []
      client.log.info(
        { host: packet.hostUserName, refusal },
        'private adventure refused',
      )
      return client.send<QuestJoinPrivateOutgoing>(
        QuestJoinPrivateOutgoing.refused(
          packet.room,
          refusal ?? 'NQ',
          detail ?? null,
        ),
      )
    }

    await this.runner.enlist(client, adventure)

    await client.send<QuestJoinPrivateOutgoing>(
      QuestJoinPrivateOutgoing.joined(
        packet.room,
        adventure.id,
        adventure.template.defId,
        adventure.difficulty,
      ),
    )
    await this.runner.tellLobby(adventure)
  }

  /**
   * Checks a player can join a private adventure
   * @param player The player
   * @param host The host, or null
   * @param adventure The adventure, or null
   * @returns The refusal, or null
   */
  private refusal(
    player: Player,
    host: Player | null,
    adventure: Adventure | null,
  ): QuestRefused | null {
    if (!host || !adventure || adventure.started || host === player) {
      return [QuestRefusal.Missing, null]
    }
    if (host.buddies.blocks(player.username)) {
      return [QuestRefusal.Blocked, null]
    }
    if (adventure.full) return [QuestRefusal.Full, null]

    return this.runner.refusal(player, adventure.template, adventure.difficulty)
  }
}
