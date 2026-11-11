import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * An idle timeout
 * @class
 */
export class IdleTimeoutIncoming extends SmartFox.xt(
  Incoming.IdleTimeout,
  {},
) {}
