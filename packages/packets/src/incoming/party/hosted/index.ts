import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the hosted parties
 * @class
 */
export class HostedPartyListIncoming extends SmartFox.xt(
  Incoming.HostedPartyList,
  {
    /**
     * The first to list
     */
    start: Field.int32(),
    /**
     * How many to list
     */
    limit: Field.int32(),
  },
) {}
