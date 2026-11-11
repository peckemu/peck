import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Marks adopt a pet cards seen
 * @class
 */
export class AdoptAPetsSeenIncoming extends SmartFox.xt(
  Incoming.AdoptAPetsSeen,
  {
    /**
     * The cards' definition ids
     */
    defIds: SmartFox.rest(Field.int32()),
  },
) {}
