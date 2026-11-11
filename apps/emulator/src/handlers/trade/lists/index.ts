import { injectable } from '@needle-di/core'
import { type OwnedDenItem, type Player, TradeRules } from '@peck/game'
import {
  FramedMasterpiece,
  TradedDenItem,
  TradeListOutgoing,
} from '@peck/packets'

import { type GameClient } from '../../../clients/client/index.ts'

/**
 * Sends trade lists
 * @class
 */
@injectable()
export class TradeLists {
  /**
   * Builds a player's trade list
   * @param room The target room
   * @param player The player
   * @returns The packet
   */
  public of(room: number, player: Player): TradeListOutgoing {
    const contents = TradeRules.contents(player)

    return TradeListOutgoing.of({
      room,
      userName: player.username,
      clothing: contents.clothing,
      denItems: contents.denItems.map((item: OwnedDenItem): TradedDenItem =>
        TradedDenItem.of({
          defId: item.defId,
          invIdx: item.invIdx,
          version: item.version,
          masterpiece: FramedMasterpiece.of(item.masterpiece ?? {}),
        }),
      ),
      pets: contents.pets,
    })
  }

  /**
   * Sends a player their own trade list
   * @param session The player's session
   */
  public async sendOwn(session: GameClient): Promise<void> {
    const { player } = session
    if (!player) return

    await session.send<TradeListOutgoing>(this.of(-1, player))
  }
}
