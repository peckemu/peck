import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Reports a player with evidence
 * @class
 */
export class ReportEvidenceIncoming extends SmartFox.xt(
  Incoming.ReportEvidence,
  {
    /**
     * The player reported
     */
    userName: Field.string(),
    /**
     * The rule broken
     */
    reasonId: Field.int32(),
    /**
     * The kind of thing reported
     */
    dataType: Field.int32(),
    /**
     * The thing reported
     */
    data: Field.string(),
  },
) {}
