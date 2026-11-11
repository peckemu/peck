import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A newspaper page was seen
 * @class
 */
export class NewspaperSeenOutgoing extends SmartFox.xt(Outgoing.NewspaperSeen, {
  /**
   * The page's definition id
   */
  defId: Field.int32(),
  /**
   * The seen time in seconds
   */
  timeSeen: Field.int32(),
}) {}
