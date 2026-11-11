import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The next mastery award serial
 * @class
 */
export class MinigameMasteryOutgoing extends SmartFox.xt(
  Outgoing.MinigameMastery,
  {
    /**
     * The serial
     */
    serial: Field.int32(),
    /**
     * Whether the pet mastered the game
     */
    mastered: Field.string(),
  },
) {}
