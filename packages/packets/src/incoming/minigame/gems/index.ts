import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Claims gems won in a minigame
 * @class
 */
export class MinigameGemsIncoming extends SmartFox.xt(Incoming.MinigameGems, {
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
}) {}
