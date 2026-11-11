import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for a wall's token
 * @class
 */
export class WallTokenIncoming extends SmartFox.xt(Incoming.WallToken, {
  /**
   * Whose wall
   */
  userName: Field.string(),
}) {}
