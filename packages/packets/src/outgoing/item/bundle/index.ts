import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a bundle was bought
 * @class
 */
export class DiamondBundleOutgoing extends SmartFox.xt(Outgoing.DiamondBundle, {
  /**
   * Whether it was bought
   */
  bought: Field.string(),
  /**
   * The diamonds left
   */
  diamonds: Field.default(Field.optional(Field.int32()), null),
}) {
  /**
   * Says the bundle was bought
   * @param room The target room
   * @param diamonds The diamonds left
   * @returns The packet
   */
  public static bought(room: number, diamonds: number): DiamondBundleOutgoing {
    return DiamondBundleOutgoing.of({
      room,
      bought: 'true',
      diamonds,
    })
  }

  /**
   * Says the bundle wasn't bought
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): DiamondBundleOutgoing {
    return DiamondBundleOutgoing.of({
      room,
      bought: 'false',
    })
  }
}
