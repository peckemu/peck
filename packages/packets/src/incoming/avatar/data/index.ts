import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for one of a player's avatars
 * @class
 */
export class AvatarDataIncoming extends SmartFox.xt(Incoming.AvatarData, {
  /**
   * Whose avatar
   */
  userName: Field.string(),
  /**
   * Which avatar
   */
  perUserAvId: Field.int32(),
  /**
   * The attached items
   */
  items: Field.int32(),
}) {}
