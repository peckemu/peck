import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * An avatar leaves the room
 * @class
 */
export class AvatarLeftOutgoing extends SmartFox.xt(Outgoing.AvatarLeft, {
  /**
   * The player's session id
   */
  userId: Field.int32(),
}) {}
