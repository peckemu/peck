import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../../headers/index.ts'

/**
 * Asks for the den's eco system
 * @class
 */
export class DenEcoStateIncoming extends SmartFox.xt(
  Incoming.DenEcoState,
  {},
) {}
