import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The email was validated
 * @class
 */
export class EmailValidatedOutgoing extends SmartFox.xt(
  Outgoing.EmailValidated,
  {},
) {}
