import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../headers/index.ts'

/**
 * How many like something
 * @class
 */
export class LikesOutgoing extends SmartFox.xt(Outgoing.Likes, {
  /**
   * Whether it worked
   */
  result: Field.int32(),
  /**
   * Whether the player likes it
   */
  liked: Field.int32(),
  /**
   * How many
   */
  count: Field.int32(),
}) {}

/**
 * Whether a like was taken
 * @class
 */
export class LikeOutgoing extends SmartFox.xt(Outgoing.Like, {
  /**
   * Whether it was
   */
  result: Field.int32(),
}) {}
