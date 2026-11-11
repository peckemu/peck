import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Goes to a party
 * @class
 */
export class PartyJoinIncoming extends SmartFox.xt(Incoming.PartyJoin, {
  /**
   * The party
   */
  defId: Field.int32(),
}) {}
