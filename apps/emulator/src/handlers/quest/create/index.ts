import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { Adventures, QuestCatalogue } from '@peck/game'
import {
  QuestCreateIncoming,
  QuestCreateOutgoing,
  QuestRefusal,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { QuestRunner } from '../runner/index.ts'

/**
 * Opens a private adventure
 * @class
 */
@injectable()
@signedIn
export class QuestCreateHandler {
  /**
   * Every adventure
   */
  private readonly quests = inject<QuestCatalogue>(QuestCatalogue)

  /**
   * Every adventure being played
   */
  private readonly adventures = inject<Adventures>(Adventures)

  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Opens the player's own lobby
   * @param session the host
   * @param packet the lobby settings
   */
  @on<QuestCreateIncoming>(QuestCreateIncoming)
  public async create(
    session: Session<GameClient>,
    packet: QuestCreateIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const difficulty = packet.difficulty === 1 ? 1 : 0

    const template = this.quests.get(packet.scriptDefId)
    const refused = player.member
      ? this.runner.refusal(player, template, difficulty)
      : ([QuestRefusal.Members, null] as const)
    if (refused || !template) {
      const [refusal, detail] = refused ?? []
      client.log.info(
        { scriptDefId: packet.scriptDefId, refusal },
        'private adventure refused',
      )
      return client.send<QuestCreateOutgoing>(
        QuestCreateOutgoing.refused(
          packet.room,
          refusal ?? 'NV',
          detail ?? null,
        ),
      )
    }

    await this.runner.leaveLobby(client, false)
    const adventure = this.adventures.open(template, difficulty, player.gameId)
    await this.runner.enlist(client, adventure)

    await client.send<QuestCreateOutgoing>(
      QuestCreateOutgoing.joined(packet.room, adventure.id, template.defId),
    )
    await this.runner.tellLobby(adventure)
  }
}
