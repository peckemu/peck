import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Hides or shows a moderator
 * @class
 */
export class InvisibleIncoming extends SmartFox.xt(Incoming.Invisible, {
  /**
   * Whether to be seen
   */
  visible: Field.default(Field.optional(Field.boolean()), null),
  /**
   * Where they stand across
   */
  x: Field.default(Field.optional(Field.int32()), null),
  /**
   * Where they stand down
   */
  y: Field.default(Field.optional(Field.int32()), null),
  /**
   * Their idle animation
   */
  animation: Field.default(Field.optional(Field.uint32()), null),
  /**
   * The fields after
   */
  extra: SmartFox.rest(Field.string()),
}) {}
