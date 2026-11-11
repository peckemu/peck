import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The version was accepted
 * @class
 */
export class ApiOkOutgoing extends SmartFox.sys(Outgoing.ApiOk, {}) {}
