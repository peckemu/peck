import { inject, injectable } from '@needle-di/core'
import {
  type BuddyEvent,
  ClusterEvents,
  type MasterpieceEvent,
} from '@peck/cluster'
import { MasterpieceRepository } from '@peck/database'
import { type Player, RoomManager } from '@peck/game'
import { type Logger } from '@peck/logger'
import {
  CurrencyOutgoing,
  type DenItemsOutgoing,
  type DenStateOutgoing,
} from '@peck/packets'

import { DenView } from '../../den/view/index.ts'
import { type GameClient } from '../../../clients/client/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'
import { LoggerToken } from '../../../tokens/index.ts'

/**
 * The diamonds currency
 */
const DIAMONDS = 3

/**
 * Keeps den item masterpieces
 * @class
 */
@injectable()
export class MasterpieceFrames {
  /**
   * Keeps masterpieces
   */
  private readonly masterpieces = inject<MasterpieceRepository>(
    MasterpieceRepository,
  )

  /**
   * Events from other nodes
   */
  private readonly events =
    inject<ClusterEvents<BuddyEvent | MasterpieceEvent>>(ClusterEvents)

  /**
   * Shows den items
   */
  private readonly view = inject<DenView>(DenView)

  /**
   * The rooms
   */
  private readonly rooms = inject<RoomManager>(RoomManager)

  /**
   * The sessions
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * The logger
   */
  private readonly logger = inject<Logger>(LoggerToken)

  /**
   * Starts listening
   */
  public async start(): Promise<void> {
    await this.events.listen((event) => {
      if (event.type !== 'masterpiece-decided') return

      void this.decided(event).catch((error: unknown) => {
        this.logger.warn({ err: error }, 'masterpiece decision failed')
      })
    })
  }

  /**
   * Adds a player's masterpieces
   * @param player The player
   */
  public async dress(player: Player): Promise<void> {
    const found = await this.masterpieces.byIds(
      player.denItems.map(({ uniqueImageId }) => uniqueImageId ?? ''),
    )
    if (found.size === 0) return

    for (const [index, item] of player.denItems.entries()) {
      const art = found.get(item.uniqueImageId ?? '')
      if (!art) continue

      player.denItems[index] = {
        ...item,
        masterpiece: {
          uniqueImageId: art.uniqueImageId,
          approved: art.approved,
          creatorGameId: art.creatorGameId,
          creatorUuid: art.creatorUuid,
        },
      }
    }
  }

  /**
   * Sends a player their den items
   * @param session The player's session
   * @param player The player
   */
  public async sendItems(session: GameClient, player: Player): Promise<void> {
    await session.send<DenItemsOutgoing>(this.view.items(-1, player))
  }

  /**
   * Applies a staff decision
   * @param event The decision
   */
  private async decided(event: MasterpieceEvent): Promise<void> {
    const session = this.sessions.byPlayer(event.gameId)
    const player = session?.player
    if (!session || !player) return

    const framed = player.denItems.filter(
      ({ masterpiece }) => masterpiece?.uniqueImageId === event.uniqueImageId,
    )

    for (let index = player.denItems.length - 1; index >= 0; index -= 1) {
      const item = player.denItems[index]
      if (!item?.masterpiece || !framed.includes(item)) continue

      if (event.approved) {
        player.denItems[index] = {
          ...item,
          masterpiece: { ...item.masterpiece, approved: true },
        }
      } else {
        player.denItems.splice(index, 1)
      }
    }

    if (event.token) {
      player.denItems.push({
        invIdx: event.token.invIdx,
        defId: event.token.defId,
        categoryId: 0,
        version: 0,
        x: 0,
        y: 0,
        flipped: false,
        userNameLink: '',
        denStoreInvIdx: 0,
        uniqueImageId: '',
      })
    }

    player.wallet.set('diamonds', event.diamonds)
    await session.send<CurrencyOutgoing>(
      CurrencyOutgoing.of({
        room: -1,
        currency: DIAMONDS,
        balance: event.diamonds,
        reason: 0,
      }),
    )
    await this.sendItems(session, player)

    const placed = framed.filter(({ categoryId }) => categoryId !== 0)
    const den = this.rooms.instancesOf(`den${player.username}`)[0]
    if (!den || placed.length === 0) return

    const shown = placed.map((item) => ({
      ...item,
      categoryId: event.approved ? item.categoryId : 0,
      masterpiece: item.masterpiece
        ? { ...item.masterpiece, approved: event.approved }
        : undefined,
    }))
    await this.sessions.broadcast<DenStateOutgoing>(
      den.id,
      this.view.layout(den.id, shown),
    )
  }
}
