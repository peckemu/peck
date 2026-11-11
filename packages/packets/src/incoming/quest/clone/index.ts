import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the adventure again
 * @class
 */
export class QuestCloneIncoming extends SmartFox.xt(Incoming.QuestClone, {}) {}
