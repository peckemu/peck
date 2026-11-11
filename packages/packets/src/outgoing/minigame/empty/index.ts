import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A minigame's room is empty
 * @class
 */
export class MinigameEmptyOutgoing extends SmartFox.xt(
  Outgoing.MinigameEmpty,
  {},
) {}
