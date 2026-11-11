import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Claims mastery points for a pet
 * @class
 */
export class MinigameMasteryIncoming extends SmartFox.xt(
  Incoming.MinigameMastery,
  {
    /**
     * The folded amount
     */
    amountSum: Field.float64(),
    /**
     * The folded game
     */
    gameSum: Field.float64(),
    /**
     * The check
     */
    checkSum: Field.float64(),
  },
) {}
