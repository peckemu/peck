import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * A keep alive
 * @class
 */
export class KeepAliveIncoming extends SmartFox.xt(Incoming.KeepAlive, {}) {}
