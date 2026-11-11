import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the buddy and blocked lists
 * @class
 */
export class BuddyListIncoming extends SmartFox.xt(Incoming.BuddyList, {}) {}
