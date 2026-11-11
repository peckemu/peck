import { DenEpicIncoming, DenEpicOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Lists the epic dens
 * @class
 */
@injectable()
@signedIn
export class DenEpicHandler {
  /**
   * Sends the epic dens
   * @param session who sent it
   * @param packet the epic dens request
   */
  @Guards.limit(5, 5_000)
  @on<DenEpicIncoming>(DenEpicIncoming)
  public async epic(
    session: Session<GameClient>,
    packet: DenEpicIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)

    await client.send<DenEpicOutgoing>(
      DenEpicOutgoing.of({ room: packet.room, userNames: [] }),
    )
  }
}
