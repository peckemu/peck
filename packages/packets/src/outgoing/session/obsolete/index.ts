import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The version was refused
 * @class
 */
export class ApiObsoleteOutgoing extends SmartFox.sys(
  Outgoing.ApiObsolete,
  {},
) {}
