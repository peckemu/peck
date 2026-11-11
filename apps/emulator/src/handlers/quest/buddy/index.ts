import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { type Adventure, Adventures, type Player } from '@peck/game'
import {
  QuestJoinBuddyIncoming,
  QuestJoinOutgoing,
  QuestRefusal,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'
import { QuestRunner, type QuestRefused } from '../runner/index.ts'

/**
 * Joins a buddy's adventure
 * @class
 */
@injectable()
@signedIn
export class QuestJoinBuddyHandler {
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
   * Puts the player in their buddy's lobby
   * @param session who is joining
   * @param packet the buddy to follow
   */
  @on<QuestJoinBuddyIncoming>(QuestJoinBuddyIncoming)
  public async joinBuddy(
    session: Session<GameClient>,
    packet: QuestJoinBuddyIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const buddy = this.clients.byUsername(packet.buddyUserName)?.player ?? null
    const adventure = buddy ? this.adventures.of(buddy.gameId) : null
    const refused = this.refusal(player, buddy, adventure)
    if (refused || !adventure) {
      const [refusal, detail] = refused ?? []
      client.log.info(
        { buddy: packet.buddyUserName, refusal },
        'buddy adventure refused',
      )
      return client.send<QuestJoinOutgoing>(
        QuestJoinOutgoing.refused(packet.room, refusal ?? 'NV', detail ?? null),
      )
    }

    await this.runner.enlist(client, adventure)

    await client.send<QuestJoinOutgoing>(
      QuestJoinOutgoing.joined(
        packet.room,
        adventure.id,
        adventure.template.defId,
        adventure.difficulty,
      ),
    )
    await this.runner.tellLobby(adventure)
  }

  /**
   * Checks a player can join a buddy's adventure
   * @param player The player
   * @param buddy The buddy, or null
   * @param adventure The adventure, or null
   * @returns The refusal, or null
   */
  private refusal(
    player: Player,
    buddy: Player | null,
    adventure: Adventure | null,
  ): QuestRefused | null {
    if (!buddy || !adventure || adventure.started || buddy === player) {
      return [QuestRefusal.Invalid, null]
    }
    if (!player.buddies.has(buddy.username)) return [QuestRefusal.Invalid, null]
    if (buddy.buddies.blocks(player.username)) {
      return [QuestRefusal.Blocked, null]
    }
    if (adventure.full) return [QuestRefusal.Full, null]

    return this.runner.refusal(player, adventure.template, adventure.difficulty)
  }
}
