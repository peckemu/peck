import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A player's den privacy
 * @class
 */
export class DenPrivacyOutgoing extends SmartFox.xt(Outgoing.DenPrivacy, {
  /**
   * The den's owner
   */
  userName: Field.string(),
  /**
   * 0 nobody, 1 buddies, 2 everyone
   */
  privacy: Field.int32(),
}) {}
