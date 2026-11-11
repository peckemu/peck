import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for a hosted party's server
 * @class
 */
export class HostedPartyNodeIncoming extends SmartFox.xt(
  Incoming.HostedPartyNode,
  {
    /**
     * The host's uuid
     */
    hostUuid: Field.string(),
  },
) {}
