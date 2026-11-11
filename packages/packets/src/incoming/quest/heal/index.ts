import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Says a heal landed
 * @class
 */
export class QuestHealIncoming extends SmartFox.xt(Incoming.QuestHeal, {
  /**
   * The weapon
   */
  weaponDefId: Field.int32(),
  /**
   * The player healed
   */
  userId: Field.int32(),
}) {}
