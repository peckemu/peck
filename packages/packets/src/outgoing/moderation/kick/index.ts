import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a kick worked
 * @class
 */
export class KickOutgoing extends SmartFox.xt(Outgoing.Kick, {
  /**
   * Whether it worked
   */
  success: Field.boolean(),
}) {
  /**
   * Says the kick worked
   * @param room The target room
   * @returns The packet
   */
  public static done(room: number): KickOutgoing {
    return KickOutgoing.of({
      room,
      success: true,
    })
  }

  /**
   * Says the kick failed
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): KickOutgoing {
    return KickOutgoing.of({
      room,
      success: false,
    })
  }
}
