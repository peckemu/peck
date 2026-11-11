import { injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { ApiOkOutgoing, VersionCheckIncoming } from '@peck/packets'

import { type GameClient } from '../../../clients/client/index.ts'

/**
 * Accepts any SmartFox version
 * @class
 */
@injectable()
export class VersionCheckHandler {
  /**
   * Accepts the version
   * @param session the new connection
   */
  @on<VersionCheckIncoming>(VersionCheckIncoming)
  public version(session: Session<GameClient>): void {
    session.send(ApiOkOutgoing.of({}))
  }
}
