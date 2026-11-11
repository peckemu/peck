import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Sets the player's den privacy or asks for someone's
 * @class
 */
export class DenPrivacyIncoming extends SmartFox.xt(Incoming.DenPrivacy, {
  /**
   * Whether it asks for someone's
   */
  lookup: Field.boolean(),
  /**
   * The setting or the den's owner
   */
  value: Field.string(),
}) {}
