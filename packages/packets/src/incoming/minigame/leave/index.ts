import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Leaves a minigame
 * @class
 */
export class MinigameLeaveIncoming extends SmartFox.xt(
  Incoming.MinigameLeave,
  {},
) {}
