import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether the activation email was sent
 * @class
 */
export class EmailActivationOutgoing extends SmartFox.xt(
  Outgoing.EmailActivation,
  {
    /**
     * Whether the email was sent
     */
    sent: Field.boolean(),
  },
) {}
