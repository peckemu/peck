import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for another node
 * @class
 */
export class NodeHopIncoming extends SmartFox.xt(Incoming.NodeHop, {}) {}
