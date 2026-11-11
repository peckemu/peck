import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The epic dens
 * @class
 */
export class DenEpicOutgoing extends SmartFox.xt(Outgoing.DenEpic, {
  /**
   * The dens' owners
   */
  userNames: Field.list(Field.string()),
}) {}
