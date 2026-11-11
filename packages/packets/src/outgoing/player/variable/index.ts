import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * An item a variable change gave
 * @class
 */
export class EarnedItem extends Packet.of({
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
 * A user variable changed
 * @class
 */
export class UserVariableChangedOutgoing extends SmartFox.xt(
  Outgoing.UserVariableChanged,
  {
    /**
     * The variable's id
     */
    varId: Field.int32(),
    /**
     * Its value now
     */
    value: Field.float64(),
    /**
     * The achievements the change earned
     */
    achievements: Field.list(Field.packet(EarnedItem)),
  },
) {}
