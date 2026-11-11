import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Marks a newspaper page seen
 * @class
 */
export class NewspaperSeenIncoming extends SmartFox.xt(Incoming.NewspaperSeen, {
  /**
   * The page's definition id
   */
  defId: Field.int32(),
}) {}
