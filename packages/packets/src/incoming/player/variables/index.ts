import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the player's user variables
 * @class
 */
export class UserVariablesIncoming extends SmartFox.xt(
  Incoming.UserVariables,
  {},
) {}
