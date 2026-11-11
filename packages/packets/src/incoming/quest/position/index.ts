import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Says where an actor is
 * @class
 */
export class QuestPositionIncoming extends SmartFox.xt(Incoming.QuestPosition, {
  /**
   * The actor
   */
  actorId: Field.string(),
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
  /**
   * How fast it walks
   */
  velocity: Field.int32(),
  /**
   * What it seeks
   */
  seekType: Field.int32(),
  /**
   * The nearest player across
   */
  nearestX: Field.int32(),
  /**
   * The nearest player down
   */
  nearestY: Field.int32(),
}) {}
