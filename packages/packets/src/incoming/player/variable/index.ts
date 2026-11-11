import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Sets a user variable
 * @class
 */
export class UserVariableSetIncoming extends SmartFox.xt(
  Incoming.UserVariableSet,
  {
    /**
     * The variable's id
     */
    varId: Field.int32(),
    /**
     * The value or bit
     */
    value: Field.int32(),
    /**
     * Whether to set the bit
     */
    on: Field.int32(),
  },
) {}
