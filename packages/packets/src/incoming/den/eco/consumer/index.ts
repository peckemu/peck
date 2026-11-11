import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../../headers/index.ts'

/**
 * Switches a den eco item on or off
 * @class
 */
export class DenEcoConsumerIncoming extends SmartFox.xt(
  Incoming.DenEcoConsumer,
  {
    /**
     * Its place in the player's den items
     */
    invIdx: Field.int32(),
    /**
     * Whether it is switched on
     */
    online: Field.boolean(),
  },
) {}
