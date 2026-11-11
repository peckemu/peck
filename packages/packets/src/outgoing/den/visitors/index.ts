import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Someone came into or left the player's den
 * @class
 */
export class DenVisitorsOutgoing extends SmartFox.xt(Outgoing.DenVisitors, {
  /**
   * How many are in the den
   */
  count: Field.int32(),
  /**
   * Whether they came in
   */
  entering: Field.boolean(),
  /**
   * Who came in or left
   */
  username: Field.string(),
}) {
  /**
   * Says someone came into the den
   * @param count How many are in the den
   * @param username Who came in
   * @returns The packet
   */
  public static entered(count: number, username: string): DenVisitorsOutgoing {
    return DenVisitorsOutgoing.of({
      room: -1,
      count,
      entering: true,
      username,
    })
  }

  /**
   * Says someone left the den
   * @param count How many are in the den
   * @param username Who left
   * @returns The packet
   */
  public static left(count: number, username: string): DenVisitorsOutgoing {
    return DenVisitorsOutgoing.of({
      room: -1,
      count,
      entering: false,
      username,
    })
  }
}
