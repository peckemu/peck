import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Keeps a minigame score
 * @class
 */
export class MinigameScoreIncoming extends SmartFox.xt(Incoming.MinigameScore, {
  /**
   * The folded score
   */
  mainSum: Field.float64(),
  /**
   * One check
   */
  valueSum: Field.float64(),
  /**
   * Another check
   */
  numSum: Field.float64(),
  /**
   * The folded user variable
   */
  varRefSum: Field.float64(),
  /**
   * The folded game
   */
  gameSum: Field.float64(),
}) {}
