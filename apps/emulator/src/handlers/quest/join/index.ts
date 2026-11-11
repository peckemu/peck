import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { Adventures, QuestCatalogue } from '@peck/game'
import { QuestJoinIncoming, QuestJoinOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { QuestRunner } from '../runner/index.ts'

/**
 * Joins or opens a public adventure
 * @class
 */
@injectable()
@signedIn
export class QuestJoinHandler {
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
   * Puts the player in a lobby
   * @param session who is joining
   * @param packet the adventure they want
   */
  @on<QuestJoinIncoming>(QuestJoinIncoming)
  public async join(
    session: Session<GameClient>,
    packet: QuestJoinIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const difficulty = packet.difficulty === 1 ? 1 : 0

    const template = this.quests.get(packet.scriptDefId)
    const refused = this.runner.refusal(player, template, difficulty)
    if (refused || !template) {
      const [refusal, detail] = refused ?? []
      client.log.info(
        { scriptDefId: packet.scriptDefId, refusal },
        'adventure refused',
      )
      return client.send<QuestJoinOutgoing>(
        QuestJoinOutgoing.refused(packet.room, refusal ?? 'NV', detail ?? null),
      )
    }

    const adventure =
      this.adventures.lobbyFor(template.defId, difficulty) ??
      this.adventures.open(template, difficulty)
    await this.runner.enlist(client, adventure)

    await client.send<QuestJoinOutgoing>(
      QuestJoinOutgoing.joined(
        packet.room,
        adventure.id,
        template.defId,
        difficulty,
      ),
    )
    await this.runner.tellLobby(adventure)
  }
}
