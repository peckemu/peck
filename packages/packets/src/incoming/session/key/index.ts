import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the login key
 * @class
 */
export class RandomKeyIncoming extends SmartFox.sys(Incoming.RandomKey, {}) {}
