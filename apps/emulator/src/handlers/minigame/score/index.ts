import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { MinigameRepository } from '@peck/database'
import { MinigameCatalogue, Minigames, MOST_SCORE } from '@peck/game'
import { MinigameScoreIncoming } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { PlayerVariables } from '../../../clients/variables/index.ts'

/**
 * Keeps a minigame score
 * @class
 */
@injectable()
@signedIn
export class MinigameScoreHandler {
  /**
   * Every minigame
   */
  private readonly games = inject<MinigameCatalogue>(MinigameCatalogue)

  /**
   * The minigame players
   */
  private readonly minigames = inject<Minigames>(Minigames)

  /**
   * Minigame stats
   */
  private readonly repository = inject<MinigameRepository>(MinigameRepository)

  /**
   * Sets the player's counters
   */
  private readonly variables = inject<PlayerVariables>(PlayerVariables)

  /**
   * Keeps the score
   * @param session who sent it
   * @param packet the score they got
   */
  @Guards.limit(5, 5_000)
  @on<MinigameScoreIncoming>(MinigameScoreIncoming)
  public async score(
    session: Session<GameClient>,
    packet: MinigameScoreIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const seat = this.minigames.of(player.gameId)
    const game = seat ? this.games.get(seat.gameDefId) : null
    const score = seat ? Minigames.unfoldScore(packet, seat.scoreSerial) : null

    const valid =
      seat !== null &&
      game !== null &&
      score !== null &&
      game.leaderboardUserVarRef > 0 &&
      score.varRef === game.leaderboardUserVarRef &&
      score.gameDefId === seat.gameDefId &&
      score.score >= 0 &&
      score.score <= MOST_SCORE

    if (!valid) {
      client.log.info({ gameDefId: seat?.gameDefId }, 'score refused')
      return
    }

    const best = await this.repository.score(
      player.gameId,
      seat.gameDefId,
      score.score,
    )
    const kept = player.variables.get(game.leaderboardUserVarRef)?.value ?? 0

    if (best > kept) {
      await this.variables.set(client, game.leaderboardUserVarRef, best)
    }
  }
}
