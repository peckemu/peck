import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The next gem award serial
 * @class
 */
export class MinigameGemsOutgoing extends SmartFox.xt(Outgoing.MinigameGems, {
  /**
   * The serial
   */
  serial: Field.int32(),
  /**
   * Whether scores use it too
   */
  forScore: Field.boolean(),
}) {}
