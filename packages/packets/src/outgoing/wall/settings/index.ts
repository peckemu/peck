import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether the wall setting was kept
 * @class
 */
export class WallSettingsSetOutgoing extends SmartFox.xt(
  Outgoing.WallSettingsSet,
  {
    /**
     * Whether it was
     */
    result: Field.int32(),
  },
) {}

/**
 * Who may open a wall
 * @class
 */
export class WallSettingsOutgoing extends SmartFox.xt(Outgoing.WallSettings, {
  /**
   * 0 nobody, 1 buddies, 2 anyone
   */
  setting: Field.int32(),
}) {}
