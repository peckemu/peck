import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { type HostedParty, HostedParties } from '@peck/game'
import {
  HostedPartyListIncoming,
  HostedPartyListOutgoing,
  HostedPartyPage,
  ListedHostedParty,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { type Config } from '../../../config/index.ts'
import { GameClient } from '../../../clients/client/index.ts'
import { ConfigToken } from '../../../tokens/index.ts'

/**
 * The most a page holds
 */
const MOST_LISTED = 200

/**
 * Lists the parties players host here
 * @class
 */
@injectable()
@signedIn
export class HostedPartyListHandler {
  /**
   * The emulator config
   */
  private readonly config = inject<Config>(ConfigToken)

  /**
   * The parties players host
   */
  private readonly hosted = inject<HostedParties>(HostedParties)

  /**
   * Sends a page of the parties
   * @param session who sent it
   * @param packet the list request
   */
  @on<HostedPartyListIncoming>(HostedPartyListIncoming)
  public async list(
    session: Session<GameClient>,
    packet: HostedPartyListIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const now = Date.now()
    const running = this.hosted.running(now)
    const start = Math.max(packet.start, 0)

    const parties = running
      .slice(start, start + Math.min(Math.max(packet.limit, 0), MOST_LISTED))
      .map((party: HostedParty): ListedHostedParty =>
        ListedHostedParty.of({
          hostUuid: party.hostUuid,
          name: party.name,
          node: this.config.node.host,
          defId: party.defId,
          secondsLeft: Math.ceil((party.endsAt - now) / 1000),
        }),
      )
    const page =
      running.length > 0
        ? HostedPartyPage.of({ start, shown: parties.length, parties })
        : null

    await client.send<HostedPartyListOutgoing>(
      HostedPartyListOutgoing.of({
        room: packet.room,
        total: running.length,
        page,
      }),
    )
  }
}
