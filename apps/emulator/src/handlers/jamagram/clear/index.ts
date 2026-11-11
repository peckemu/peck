import { injectable } from '@needle-di/core'
import { on } from '@netifyjs/protocol'
import { JamagramClearIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'

/**
 * Clears the inbox cache
 * @class
 */
@injectable()
@signedIn
export class JamagramClearHandler {
  /**
   * Does nothing
   */
  @on<JamagramClearIncoming>(JamagramClearIncoming)
  public clear(): void {
    return
  }
}
