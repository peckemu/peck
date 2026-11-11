import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A player on a leaderboard
 * @class
 */
export class RankedPlayer extends Packet.of({
  /**
   * Their username
   */
  username: Field.string(),
  /**
   * Their best score, or -1
   */
  score: Field.int32(),
}) {}

/**
 * A minigame's leaderboards
 * @class
 */
export class MinigameLeaderboardOutgoing extends SmartFox.xt(
  Outgoing.MinigameLeaderboard,
  {
    /**
     * The game, or -1
     */
    gameDefId: Field.int32(),
    /**
     * Each board, the asking player first
     */
    boards: Field.default(
      SmartFox.rest(Field.list(Field.packet(RankedPlayer))),
      [],
    ),
  },
) {}
