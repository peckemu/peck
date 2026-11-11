import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Takes a world item's gift
 * @class
 */
export class WorldItemGiftIncoming extends SmartFox.xt(Incoming.WorldItemGift, {
  /**
   * The world item's definition id
   */
  defId: Field.int32(),
  /**
   * The den item's version
   */
  version: Field.int32(),
  /**
   * The clothing colour index
   */
  colorIndex: Field.int32(),
}) {}
