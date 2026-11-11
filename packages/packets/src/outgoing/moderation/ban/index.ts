import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a ban worked
 * @class
 */
export class BanOutgoing extends SmartFox.xt(Outgoing.Ban, {
  /**
   * Whether it worked
   */
  success: Field.boolean(),
}) {
  /**
   * Says the ban worked
   * @param room The target room
   * @returns The packet
   */
  public static done(room: number): BanOutgoing {
    return BanOutgoing.of({
      room,
      success: true,
    })
  }

  /**
   * Says the ban failed
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): BanOutgoing {
    return BanOutgoing.of({
      room,
      success: false,
    })
  }
}
