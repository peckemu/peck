import { injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { RandomKeyIncoming, RandomKeyOutgoing } from '@peck/packets'
import { guest } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Hands out the login key
 * @class
 */
@injectable()
@guest
export class RandomKeyHandler {
  /**
   * Sends a fresh login key
   * @param session who asked
   */
  @on<RandomKeyIncoming>(RandomKeyIncoming)
  public key(session: Session<GameClient>): void {
    const key = crypto.randomUUID().replaceAll('-', '')
    GameClient.of(session).randomKey = key

    session.send(RandomKeyOutgoing.of({ key }))
  }
}
