import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Turns the player into a phantom or back
 * @class
 */
export class DenPhantomIncoming extends SmartFox.xt(Incoming.DenPhantom, {
  /**
   * Whether they become a phantom
   */
  phantom: Field.boolean(),
}) {}
