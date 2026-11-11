import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Says a phantom caught the player
 * @class
 */
export class QuestPhantomZapIncoming extends SmartFox.xt(
  Incoming.QuestPhantomZap,
  {
    /**
     * The phantom
     */
    actorId: Field.string(),
    /**
     * The player's session id
     */
    userId: Field.int32(),
    /**
     * Where across
     */
    x: Field.int32(),
    /**
     * Where down
     */
    y: Field.int32(),
  },
) {}
