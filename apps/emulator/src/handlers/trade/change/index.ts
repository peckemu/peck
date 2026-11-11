import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { TradeRepository } from '@peck/database'
import { TradeRules } from '@peck/game'
import { TradeListChangeIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { TradeLists } from '../lists/index.ts'

/**
 * Changes the player's trade list
 * @class
 */
@injectable()
@signedIn
export class TradeListChangeHandler {
  /**
   * Trade lists and trades
   */
  private readonly repository = inject<TradeRepository>(TradeRepository)

  /**
   * Sends trade lists
   */
  private readonly lists = inject<TradeLists>(TradeLists)

  /**
   * Saves the change
   * @param session the trader
   * @param packet the new list
   */
  @Guards.limit(10, 10_000)
  @on<TradeListChangeIncoming>(TradeListChangeIncoming)
  public async change(
    session: Session<GameClient>,
    packet: TradeListChangeIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const [removed, added] = TradeRules.readChange(packet.body)
    const asked = [
      ...player.tradeList.filter(
        (ref) => !removed.some((each) => TradeRules.same(each, ref)),
      ),
      ...added.filter(
        (ref) => !player.tradeList.some((each) => TradeRules.same(each, ref)),
      ),
    ]

    const kept = await this.repository.changeList(player.gameId, removed, added)
    player.tradeList = kept

    const same =
      kept.length === asked.length &&
      asked.every((ref) => kept.some((each) => TradeRules.same(each, ref)))
    if (!same) await this.lists.sendOwn(client)
  }
}
