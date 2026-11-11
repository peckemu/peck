import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import {
  QuestDropIncoming,
  QuestMovedItem,
  QuestMovedItemsIncoming,
  QuestMovedItemsOutgoing,
  QuestPickUpIncoming,
  QuestPickUpOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { QuestRunner } from '../runner/index.ts'

/**
 * Picks up an item
 * @class
 */
@injectable()
@signedIn
export class QuestPickUpHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Hands the player the item
   * @param session who grabbed it
   * @param packet the item
   */
  @on<QuestPickUpIncoming>(QuestPickUpIncoming)
  public async pickUp(
    session: Session<GameClient>,
    packet: QuestPickUpIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    if (!adventure?.actor(packet.actorId)) return

    const roomId = adventure.room?.id ?? packet.room
    const picked = adventure.pickUp(player.gameId, packet.actorId)
    if (picked.result === 'holding') {
      return client.send<QuestPickUpOutgoing>(
        QuestPickUpOutgoing.holding(roomId, picked.heldItem),
      )
    }
    if (picked.result === 'taken') {
      return client.send<QuestPickUpOutgoing>(
        QuestPickUpOutgoing.refused(roomId),
      )
    }

    await this.runner.tell(
      adventure,
      QuestPickUpOutgoing.pickedUp(roomId, packet.actorId, player.id),
    )
  }
}

/**
 * Drops an item
 * @class
 */
@injectable()
@signedIn
export class QuestDropHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Puts the item down
   * @param session who dropped it
   * @param packet the item and where
   */
  @on<QuestDropIncoming>(QuestDropIncoming)
  public async drop(
    session: Session<GameClient>,
    packet: QuestDropIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    const { actorId, x, y } = packet
    if (!adventure?.drop(player.gameId, actorId, x, y)) return

    await this.runner.tell(
      adventure,
      QuestPickUpOutgoing.dropped(
        adventure.room?.id ?? packet.room,
        actorId,
        player.id,
        x,
        y,
      ),
    )
  }
}

/**
 * Asks where items were moved
 * @class
 */
@injectable()
@signedIn
export class QuestMovedItemsHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Lists the moved items
   * @param session who asked
   * @param packet the room to list
   */
  @on<QuestMovedItemsIncoming>(QuestMovedItemsIncoming)
  public async movedItems(
    session: Session<GameClient>,
    packet: QuestMovedItemsIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    const items = (adventure?.movedItems() ?? []).map((spot) =>
      QuestMovedItem.of(spot),
    )

    await client.send<QuestMovedItemsOutgoing>(
      QuestMovedItemsOutgoing.of({ room: packet.room, items }),
    )
  }
}
