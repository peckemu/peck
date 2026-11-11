import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The player was sent out of a den
 * @class
 */
export class DenKickedOutgoing extends SmartFox.xt(Outgoing.DenKicked, {}) {}
