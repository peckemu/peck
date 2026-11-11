import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a silence worked
 * @class
 */
export class SilenceOutgoing extends SmartFox.xt(Outgoing.Silence, {
  /**
   * Whether it worked
   */
  success: Field.boolean(),
}) {
  /**
   * Says the silence worked
   * @param room The target room
   * @returns The packet
   */
  public static done(room: number): SilenceOutgoing {
    return SilenceOutgoing.of({
      room,
      success: true,
    })
  }

  /**
   * Says the silence failed
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): SilenceOutgoing {
    return SilenceOutgoing.of({
      room,
      success: false,
    })
  }
}
