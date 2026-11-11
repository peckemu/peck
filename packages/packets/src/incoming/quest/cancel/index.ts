import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Leaves an adventure lobby
 * @class
 */
export class QuestCancelIncoming extends SmartFox.xt(
  Incoming.QuestCancel,
  {},
) {}
