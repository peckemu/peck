import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../headers/index.ts'

/**
 * Asks how many like something
 * @class
 */
export class LikesIncoming extends SmartFox.xt(Incoming.Likes, {
  /**
   * What it is
   */
  resourceType: Field.string(),
  /**
   * Which one
   */
  resourceId: Field.string(),
  /**
   * The rest
   */
  rest: SmartFox.rest(Field.string()),
}) {}

/**
 * Likes something
 * @class
 */
export class LikeIncoming extends SmartFox.xt(Incoming.Like, {
  /**
   * What it is
   */
  resourceType: Field.string(),
  /**
   * Which one
   */
  resourceId: Field.string(),
  /**
   * The rest
   */
  rest: SmartFox.rest(Field.string()),
}) {}
