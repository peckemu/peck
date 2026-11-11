import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Chooses the animals a non-member keeps
 * @class
 */
export class AvatarOrdainIncoming extends SmartFox.xt(Incoming.AvatarOrdain, {
  /**
   * The slots chosen
   */
  avInvIds: SmartFox.rest(Field.string()),
}) {}
