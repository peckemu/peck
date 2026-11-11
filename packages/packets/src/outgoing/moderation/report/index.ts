import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a report was taken
 * @class
 */
export class ReportOutgoing extends SmartFox.xt(Outgoing.Report, {
  /**
   * Whether it worked
   */
  success: Field.boolean(),
}) {
  /**
   * Says the report worked
   * @param room The target room
   * @returns The packet
   */
  public static done(room: number): ReportOutgoing {
    return ReportOutgoing.of({
      room,
      success: true,
    })
  }

  /**
   * Says the report failed
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): ReportOutgoing {
    return ReportOutgoing.of({
      room,
      success: false,
    })
  }
}
