import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Joins a den
 * @class
 */
export class DenJoinIncoming extends SmartFox.xt(Incoming.DenJoin, {
  /**
   * den and the owner's username
   */
  denName: Field.string(),
  /**
   * Whether a foreign den was allowed
   */
  confirmLanguageChange: Field.int32(),
  /**
   * The den door, or -1
   */
  doorItem: Field.int32(),
}) {}
