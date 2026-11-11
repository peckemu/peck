import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { HostedParties } from '@peck/game'
import { HostingTimeIncoming, HostingTimeOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Sends a host's time left
 * @class
 */
@injectable()
@signedIn
export class HostingTimeHandler {
  /**
   * The parties players host
   */
  private readonly hosted = inject<HostedParties>(HostedParties)

  /**
   * Sends the seconds left
   * @param session who sent it
   * @param packet the party they asked about
   */
  @on<HostingTimeIncoming>(HostingTimeIncoming)
  public async time(
    session: Session<GameClient>,
    packet: HostingTimeIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const now = Date.now()
    const party =
      packet.uuid === '' ? null : this.hosted.byUuid(packet.uuid, now)
    const seconds = party ? Math.ceil((party.endsAt - now) / 1000) : 0

    await client.send<HostingTimeOutgoing>(
      HostingTimeOutgoing.of({ room: packet.room, secondsLeft: seconds }),
    )
  }
}
