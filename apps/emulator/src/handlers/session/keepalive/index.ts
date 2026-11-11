import { injectable } from '@needle-di/core'
import { on } from '@netifyjs/protocol'
import { KeepAliveIncoming } from '@peck/packets'

/**
 * Handles a keep alive
 * @class
 */
@injectable()
export class KeepAliveHandler {
  /**
   * Does nothing more
   */
  @on<KeepAliveIncoming>(KeepAliveIncoming)
  public keepAlive(): void {
    return
  }
}
