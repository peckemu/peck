import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the shards
 * @class
 */
export class ShardListIncoming extends SmartFox.xt(Incoming.ShardList, {}) {}
