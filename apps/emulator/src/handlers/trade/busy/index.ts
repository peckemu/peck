import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { Trades } from '@peck/game'
import { TradeBusyIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Sends the trade window state
 * @class
 */
@injectable()
@signedIn
export class TradeBusyHandler {
  /**
   * The trades in progress
   */
  private readonly trades = inject<Trades>(Trades)

  /**
   * Tracks busy players
   * @param session the trader
   * @param packet whether they are busy
   */
  @on<TradeBusyIncoming>(TradeBusyIncoming)
  public busy(session: Session<GameClient>, packet: TradeBusyIncoming): void {
    const client = GameClient.of(session)
    this.trades.setBusy(client.playing.gameId, packet.busy === 1)
  }
}
