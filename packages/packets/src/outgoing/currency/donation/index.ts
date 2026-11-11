import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a donation worked
 * @class
 */
export class GemDonationOutgoing extends SmartFox.xt(Outgoing.GemDonation, {
  /**
   * Whether it worked
   */
  result: Field.int32(),
}) {
  /**
   * Says the donation worked
   * @param room The target room
   * @returns The packet
   */
  public static donated(room: number): GemDonationOutgoing {
    return GemDonationOutgoing.of({
      room,
      result: 1,
    })
  }

  /**
   * Says the donation failed
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): GemDonationOutgoing {
    return GemDonationOutgoing.of({
      room,
      result: 0,
    })
  }
}
