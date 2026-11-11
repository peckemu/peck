import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Recycles den items or den rooms
 * @class
 */
export class DenRecycleIncoming extends SmartFox.xt(Incoming.DenRecycle, {
  /**
   * 0 den items, -1 den rooms
   */
  kind: Field.int32(),
  /**
   * Their places
   */
  invIdxs: Field.string(),
}) {}
