import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the epic dens
 * @class
 */
export class DenEpicIncoming extends SmartFox.xt(Incoming.DenEpic, {}) {}
