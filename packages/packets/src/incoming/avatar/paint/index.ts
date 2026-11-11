import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Recolours the player's animal
 * @class
 */
export class AvatarPaintIncoming extends SmartFox.xt(Incoming.AvatarPaint, {
  /**
   * The first colour
   */
  color1: Field.uint32(),
  /**
   * The second colour
   */
  color2: Field.uint32(),
  /**
   * The third colour
   */
  color3: Field.uint32(),
  /**
   * The name bar picked
   */
  nameBar: Field.int32(),
}) {}
