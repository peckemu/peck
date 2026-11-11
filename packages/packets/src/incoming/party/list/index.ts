import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the live parties
 * @class
 */
export class PartyListIncoming extends SmartFox.xt(Incoming.PartyList, {}) {}
