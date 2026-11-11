import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The den was emptied
 * @class
 */
export class DenEmptyOutgoing extends SmartFox.xt(Outgoing.DenEmpty, {}) {}
