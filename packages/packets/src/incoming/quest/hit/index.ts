import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Says something was hit
 * @class
 */
export class QuestHitIncoming extends SmartFox.xt(Incoming.QuestHit, {
  /**
   * The actor hit, or empty
   */
  actorId: Field.string(),
  /**
   * Whether the player was hit
   */
  playerHit: Field.int32(),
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
}) {}
