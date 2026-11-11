import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Finishes picking gifts
 * @class
 */
export class QuestGiftsDoneIncoming extends SmartFox.xt(
  Incoming.QuestGiftsDone,
  {
    /**
     * Always 1
     */
    done: Field.int32(),
  },
) {}
