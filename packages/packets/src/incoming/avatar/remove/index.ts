import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Removes one of the player's animals
 * @class
 */
export class AvatarRemoveIncoming extends SmartFox.xt(Incoming.AvatarRemove, {
  /**
   * The animal to remove
   */
  perUserAvId: Field.int32(),
}) {}
