import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { TradeListIncoming, TradeListOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { TradeLists } from '../lists/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'

/**
 * Sends a player's trade list
 * @class
 */
@injectable()
@signedIn
export class TradeListHandler {
  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Sends trade lists
   */
  private readonly lists = inject<TradeLists>(TradeLists)

  /**
   * Sends a local player's list
   * @param session who asked
   * @param packet whose list to show
   */
  @on<TradeListIncoming>(TradeListIncoming)
  public async list(
    session: Session<GameClient>,
    packet: TradeListIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const owner = this.sessions.byUsername(packet.userName)?.player

    const list = owner
      ? this.lists.of(packet.room, owner)
      : TradeListOutgoing.of({ room: packet.room, userName: packet.userName })

    await client.send<TradeListOutgoing>(list)
  }
}
