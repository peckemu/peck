import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The login key
 * @class
 */
export class RandomKeyOutgoing extends SmartFox.sys(
  Outgoing.RandomKey,
  {
    /**
     * The random key
     */
    key: Field.string(),
  },
  { room: -1, paths: { key: 'k' } },
) {}
