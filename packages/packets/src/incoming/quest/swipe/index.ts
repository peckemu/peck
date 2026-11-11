import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Swings a weapon
 * @class
 */
export class QuestSwipeIncoming extends SmartFox.xt(Incoming.QuestSwipe, {
  /**
   * The weapon
   */
  weaponDefId: Field.int32(),
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
  /**
   * Always empty
   */
  actorId: Field.string(),
  /**
   * The player's session id
   */
  userId: Field.int32(),
  /**
   * The weapon's colour
   */
  color: Field.uint32(),
}) {}
