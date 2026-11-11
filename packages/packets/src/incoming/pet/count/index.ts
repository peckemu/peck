import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for an adopt a pet card count
 * @class
 */
export class AdoptAPetCountIncoming extends SmartFox.xt(
  Incoming.AdoptAPetCount,
  {
    /**
     * Whose cards
     */
    userName: Field.string(),
  },
) {}
