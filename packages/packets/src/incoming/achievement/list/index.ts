import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for a player's achievements
 * @class
 */
export class AchievementsIncoming extends SmartFox.xt(Incoming.Achievements, {
  /**
   * The player's username
   */
  userName: Field.string(),
  /**
   * Seconds since the last ask
   */
  secondsSinceLastAsked: Field.int32(),
}) {}
