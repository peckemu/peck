import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * The first packet
 * @class
 */
export class VersionCheckIncoming extends SmartFox.sys(
  Incoming.VersionCheck,
  {
    /**
     * The plain version
     */
    version: Field.string(),
  },
  { paths: { version: 'ver/@v' } },
) {}
