import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks where items were moved
 * @class
 */
export class QuestMovedItemsIncoming extends SmartFox.xt(
  Incoming.QuestMovedItems,
  {},
) {}
