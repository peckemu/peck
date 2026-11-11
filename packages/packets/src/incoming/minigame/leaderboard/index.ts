import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for a minigame's leaderboards
 * @class
 */
export class MinigameLeaderboardIncoming extends SmartFox.xt(
  Incoming.MinigameLeaderboard,
  {
    /**
     * The game
     */
    gameDefId: Field.int32(),
  },
) {}
