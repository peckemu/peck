import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for an activation email
 * @class
 */
export class EmailActivationIncoming extends SmartFox.xt(
  Incoming.EmailActivation,
  {
    /**
     * The activation email address
     */
    email: Field.string(),
  },
) {}
