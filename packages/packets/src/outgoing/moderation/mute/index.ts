import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a mute worked
 * @class
 */
export class MuteOutgoing extends SmartFox.xt(Outgoing.Mute, {
  /**
   * Whether it worked
   */
  success: Field.boolean(),
}) {
  /**
   * Says the mute worked
   * @param room The target room
   * @returns The packet
   */
  public static done(room: number): MuteOutgoing {
    return MuteOutgoing.of({
      room,
      success: true,
    })
  }

  /**
   * Says the mute failed
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): MuteOutgoing {
    return MuteOutgoing.of({
      room,
      success: false,
    })
  }
}
