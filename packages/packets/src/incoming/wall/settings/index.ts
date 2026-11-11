import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Sets the player's wall access
 * @class
 */
export class WallSettingsSetIncoming extends SmartFox.xt(
  Incoming.WallSettingsSet,
  {
    /**
     * 0 nobody, 1 buddies, 2 anyone
     */
    setting: Field.int32(),
  },
) {}

/**
 * Asks for a wall's access
 * @class
 */
export class WallSettingsIncoming extends SmartFox.xt(Incoming.WallSettings, {
  /**
   * Whose wall
   */
  userName: Field.string(),
}) {}
