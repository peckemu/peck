import { injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { JamagramBuddyIncoming, JamagramBuddyOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { type GameClient } from '../../../clients/client/index.ts'

/**
 * Answers a buddy request card
 * @class
 */
@injectable()
@signedIn
export class JamagramBuddyHandler {
  /**
   * Says it can't be done
   * @param session who sent it
   * @param packet their answer to the card
   */
  @on<JamagramBuddyIncoming>(JamagramBuddyIncoming)
  public answer(
    session: Session<GameClient>,
    packet: JamagramBuddyIncoming,
  ): void {
    session.send(
      JamagramBuddyOutgoing.of({
        room: packet.room,
        result: -1,
      }),
    )
  }
}
