import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { PLAYER_DAMAGE } from '@peck/game'
import {
  PlantedSeed,
  QuestEatIncoming,
  QuestPlantAteIncoming,
  QuestPlantAteOutgoing,
  QuestPlantIncoming,
  QuestPlantOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { QuestRunner } from '../runner/index.ts'

/**
 * Plants a seed
 * @class
 */
@injectable()
@signedIn
export class QuestPlantHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Grows the plant for everyone
   * @param session the gardener
   * @param packet the plant
   */
  @on<QuestPlantIncoming>(QuestPlantIncoming)
  public async plant(
    session: Session<GameClient>,
    packet: QuestPlantIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    if (!adventure) return

    await this.runner.tell(
      adventure,
      QuestPlantOutgoing.planted(
        adventure.room?.id ?? packet.room,
        player.username,
        PlantedSeed.of({
          actorName: adventure.spawn('plant'),
          defId: packet.defId,
          x: packet.x,
          y: packet.y,
          launcherUserId: player.id,
        }),
      ),
    )
  }
}

/**
 * Says a plant bit a phantom
 * @class
 */
@injectable()
@signedIn
export class QuestEatHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Hurts the phantom
   * @param session whose plant bit
   * @param packet the phantom bitten
   */
  @on<QuestEatIncoming>(QuestEatIncoming)
  public async eat(
    session: Session<GameClient>,
    packet: QuestEatIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)

    const adventure = this.runner.playing(client.playing.gameId)
    if (!adventure) return

    await this.runner.strike(
      adventure,
      packet.phantomActorId,
      PLAYER_DAMAGE,
      client,
    )
  }
}

/**
 * Says a plant started eating
 * @class
 */
@injectable()
@signedIn
export class QuestPlantAteHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Plays the bite for everyone
   * @param session whose plant bit
   * @param packet the bite
   */
  @on<QuestPlantAteIncoming>(QuestPlantAteIncoming)
  public async ate(
    session: Session<GameClient>,
    packet: QuestPlantAteIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const adventure = this.runner.playing(client.playing.gameId)
    if (!adventure) return

    await this.runner.tell(
      adventure,
      QuestPlantAteOutgoing.of({
        room: adventure.room?.id ?? packet.room,
        plantActorId: packet.plantActorId,
        phantomActorId: packet.phantomActorId,
      }),
    )
  }
}
