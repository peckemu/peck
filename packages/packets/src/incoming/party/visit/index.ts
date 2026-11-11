import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Goes to a party a player hosts
 * @class
 */
export class HostedPartyJoinIncoming extends SmartFox.xt(
  Incoming.HostedPartyJoin,
  {
    /**
     * The host's uuid
     */
    hostUuid: Field.string(),
  },
) {}
