import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { QuestRepository } from '@peck/database'
import {
  QuestGiftIncoming,
  QuestGiftsDoneIncoming,
  QuestPlayerGiftIncoming,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { QuestRunner } from '../runner/index.ts'

/**
 * A gift picked
 */
type PickedGift = QuestGiftIncoming | QuestPlayerGiftIncoming

/**
 * Gives a picked gift
 * @param runner Runs adventures
 * @param packet The packet
 * @param client who picked it
 */
const pick = async (
  runner: QuestRunner,
  packet: PickedGift,
  client: GameClient,
): Promise<void> => {
  const player = client.playing

  const adventure = runner.playing(player.gameId)
  if (!adventure) return

  if (packet.discarded === 1 || packet.index < 0) {
    adventure.discardGift(player.gameId)
    return
  }

  const prize = adventure.pickGift(player.gameId, packet.index)
  if (prize) await runner.award(client, adventure, prize)
}

/**
 * Picks a gift
 * @class
 */
@injectable()
@signedIn
export class QuestGiftHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Gives the gift
   * @param session who is picking
   * @param packet the pick
   */
  @on<QuestGiftIncoming>(QuestGiftIncoming)
  public async gift(
    session: Session<GameClient>,
    packet: QuestGiftIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    await pick(this.runner, packet, client)
  }
}

/**
 * Picks a gift of their own
 * @class
 */
@injectable()
@signedIn
export class QuestPlayerGiftHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Gives the gift
   * @param session who is picking
   * @param packet the pick
   */
  @on<QuestPlayerGiftIncoming>(QuestPlayerGiftIncoming)
  public async gift(
    session: Session<GameClient>,
    packet: QuestPlayerGiftIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    await pick(this.runner, packet, client)
  }
}

/**
 * Finishes picking gifts
 * @class
 */
@injectable()
@signedIn
export class QuestGiftsDoneHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Adventure progress and prizes
   */
  private readonly repository = inject<QuestRepository>(QuestRepository)

  /**
   * Counts the adventure finished
   * @param session who finished
   */
  @on<QuestGiftsDoneIncoming>(QuestGiftsDoneIncoming)
  public async finish(session: Session<GameClient>): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    if (!adventure?.finish(player.gameId)) return

    const { defId } = adventure.template
    const times = await this.repository.complete(
      player.gameId,
      defId,
      adventure.difficulty,
    )
    client.log.info({ defId, times }, 'adventure finished')
  }
}
