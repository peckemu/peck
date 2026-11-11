import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Switches the player's animal
 * @class
 */
export class AvatarSwitchIncoming extends SmartFox.xt(Incoming.AvatarSwitch, {
  /**
   * The animal to switch to
   */
  perUserAvId: Field.int32(),
}) {}
