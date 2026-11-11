import { injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { IdleTimeoutIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Disconnects an idle player
 * @class
 */
@injectable()
@signedIn
export class IdleTimeoutHandler {
  /**
   * Closes the connection
   * @param session who sent it
   */
  @on<IdleTimeoutIncoming>(IdleTimeoutIncoming)
  public async disconnect(session: Session<GameClient>): Promise<void> {
    const client = GameClient.of(session)
    client.log.info('idle timeout')

    await client.close()
  }
}
