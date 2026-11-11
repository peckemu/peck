import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A membership was redeemed
 * @class
 */
export class MembershipRedeemedOutgoing extends SmartFox.xt(
  Outgoing.MembershipRedeemed,
  {
    /**
     * Whether it was
     */
    result: Field.int32(),
    /**
     * The new account type
     */
    accountType: Field.int32(),
    /**
     * The membership days left
     */
    daysLeft: Field.int32(),
    /**
     * Where the membership came from
     */
    sourceType: Field.string(),
  },
) {
  /**
   * Says a membership was redeemed
   * @param accountType The new account type
   * @param daysLeft The membership days left
   * @param sourceType Where it came from
   * @returns The packet
   */
  public static redeemed(
    accountType: number,
    daysLeft: number,
    sourceType: string,
  ): MembershipRedeemedOutgoing {
    return MembershipRedeemedOutgoing.of({
      room: -1,
      result: 1,
      accountType,
      daysLeft,
      sourceType,
    })
  }
}
