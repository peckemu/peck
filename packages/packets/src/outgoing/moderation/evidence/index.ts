import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether a report with evidence was taken
 * @class
 */
export class ReportEvidenceOutgoing extends SmartFox.xt(
  Outgoing.ReportEvidence,
  {
    /**
     * Whether it worked
     */
    success: Field.boolean(),
  },
) {
  /**
   * Says the report worked
   * @param room The target room
   * @returns The packet
   */
  public static done(room: number): ReportEvidenceOutgoing {
    return ReportEvidenceOutgoing.of({
      room,
      success: true,
    })
  }

  /**
   * Says the report failed
   * @param room The target room
   * @returns The packet
   */
  public static refused(room: number): ReportEvidenceOutgoing {
    return ReportEvidenceOutgoing.of({
      room,
      success: false,
    })
  }
}
