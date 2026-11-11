import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Empties the player's den
 * @class
 */
export class DenEmptyIncoming extends SmartFox.xt(Incoming.DenEmpty, {}) {}
