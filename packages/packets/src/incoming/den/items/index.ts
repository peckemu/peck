import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the player's den items
 * @class
 */
export class DenItemsIncoming extends SmartFox.xt(Incoming.DenItems, {}) {}
