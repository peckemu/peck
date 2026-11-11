import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Buys another animal slot
 * @class
 */
export class AvatarSlotIncoming extends SmartFox.xt(Incoming.AvatarSlot, {}) {}
