import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether the kept animals were taken
 * @class
 */
export class AvatarOrdainOutgoing extends SmartFox.xt(Outgoing.AvatarOrdain, {
  /**
   * Whether they were
   */
  success: Field.int32(),
}) {
  /**
   * Says the animals were taken
   * @param room The room
   * @returns The packet
   */
  public static chosen(room: number): AvatarOrdainOutgoing {
    return AvatarOrdainOutgoing.of({
      room,
      success: 1,
    })
  }

  /**
   * Says they weren't
   * @param room The room
   * @returns The packet
   */
  public static refused(room: number): AvatarOrdainOutgoing {
    return AvatarOrdainOutgoing.of({
      room,
      success: 0,
    })
  }
}
