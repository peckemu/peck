import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * An item an achievement gave
 * @class
 */
export class AchievementItem extends Packet.of({
  /**
   * Inventory id
   */
  invId: Field.int32(),
  /**
   * What it is
   */
  defId: Field.int32(),
}) {}

/**
 * A player's achievements
 * @class
 */
export class AchievementsOutgoing extends SmartFox.xt(Outgoing.Achievements, {
  /**
   * The player's username
   */
  userName: Field.string(),
  /**
   * The achievements
   */
  achievements: Field.list(Field.packet(AchievementItem)),
}) {}
