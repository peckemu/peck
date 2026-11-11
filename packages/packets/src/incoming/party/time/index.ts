import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for a host's time left
 * @class
 */
export class HostingTimeIncoming extends SmartFox.xt(Incoming.HostingTime, {
  /**
   * The player's uuid
   */
  uuid: Field.string(),
}) {}
