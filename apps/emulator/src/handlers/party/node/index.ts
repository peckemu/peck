import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { HostedParties } from '@peck/game'
import { HostedPartyNodeIncoming, HostedPartyNodeOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { type Config } from '../../../config/index.ts'
import { GameClient } from '../../../clients/client/index.ts'
import { ConfigToken } from '../../../tokens/index.ts'

/**
 * Sends a hosted party's server
 * @class
 */
@injectable()
@signedIn
export class HostedPartyNodeHandler {
  /**
   * The emulator config
   */
  private readonly config = inject<Config>(ConfigToken)

  /**
   * The parties players host
   */
  private readonly hosted = inject<HostedParties>(HostedParties)

  /**
   * Sends the node the party is on
   * @param session who sent it
   * @param packet the party they want
   */
  @on<HostedPartyNodeIncoming>(HostedPartyNodeIncoming)
  public async find(
    session: Session<GameClient>,
    packet: HostedPartyNodeIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const party = this.hosted.byUuid(packet.hostUuid, Date.now())

    await client.send<HostedPartyNodeOutgoing>(
      party
        ? HostedPartyNodeOutgoing.found(
            packet.room,
            party.hostUuid,
            this.config.node.host,
          )
        : HostedPartyNodeOutgoing.missing(packet.room),
    )
  }
}
