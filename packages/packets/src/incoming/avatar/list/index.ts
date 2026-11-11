import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for a player's avatars
 * @class
 */
export class AvatarListIncoming extends SmartFox.xt(Incoming.AvatarList, {
  /**
   * Whose avatars
   */
  userName: Field.string(),
}) {}
