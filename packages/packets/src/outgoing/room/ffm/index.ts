import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether the first five minutes room is ready
 * @class
 */
export class FirstFiveMinutesOutgoing extends SmartFox.xt(
  Outgoing.FirstFiveMinutes,
  {
    /**
     * Whether it is ready
     */
    ready: Field.int32(),
  },
) {}
