import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Says a phantom attacks a player
 * @class
 */
export class QuestAttackIncoming extends SmartFox.xt(Incoming.QuestAttack, {
  /**
   * The phantom
   */
  actorId: Field.string(),
  /**
   * The player attacked
   */
  userId: Field.int32(),
  /**
   * The weapon
   */
  weaponDefId: Field.int32(),
  /**
   * The weapon's colour
   */
  color: Field.uint32(),
}) {}
