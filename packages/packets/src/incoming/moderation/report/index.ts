import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Reports a player
 * @class
 */
export class ReportIncoming extends SmartFox.xt(Incoming.Report, {
  /**
   * The player reported
   */
  userName: Field.string(),
  /**
   * The rule broken
   */
  reasonId: Field.int32(),
}) {}
