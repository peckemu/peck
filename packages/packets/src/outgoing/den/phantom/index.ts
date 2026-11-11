import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A player turned into a phantom or back
 * @class
 */
export class DenPhantomOutgoing extends SmartFox.xt(Outgoing.DenPhantom, {
  /**
   * Whether it went through
   */
  success: Field.boolean(),
  /**
   * The player's SmartFox user id
   */
  userId: Field.int32(),
  /**
   * Whether they are a phantom
   */
  phantom: Field.boolean(),
}) {}
