import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { type Board, MinigameRepository } from '@peck/database'
import { MinigameCatalogue } from '@peck/game'
import {
  MinigameLeaderboardIncoming,
  MinigameLeaderboardOutgoing,
  RankedPlayer,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Sends a minigame's leaderboards
 * @class
 */
@injectable()
@signedIn
export class MinigameLeaderboardHandler {
  /**
   * Every minigame
   */
  private readonly games = inject<MinigameCatalogue>(MinigameCatalogue)

  /**
   * Minigame stats
   */
  private readonly repository = inject<MinigameRepository>(MinigameRepository)

  /**
   * Sends the leaderboards
   * @param session who sent it
   * @param packet the board they want
   */
  @on<MinigameLeaderboardIncoming>(MinigameLeaderboardIncoming)
  public async leaderboard(
    session: Session<GameClient>,
    packet: MinigameLeaderboardIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const game = this.games.get(packet.gameDefId)
    if (!game || game.leaderboardUserVarRef <= 0) {
      return client.send<MinigameLeaderboardOutgoing>(
        MinigameLeaderboardOutgoing.of({ room: packet.room, gameDefId: -1 }),
      )
    }

    const buddies = [...player.buddies].map(({ gameId }) => gameId)
    const boards = await this.repository.boards(
      player.gameId,
      game.defId,
      buddies,
    )

    await client.send<MinigameLeaderboardOutgoing>(
      MinigameLeaderboardOutgoing.of({
        room: packet.room,
        gameDefId: game.defId,
        boards: [boards.allTime, boards.thisWeek, boards.buddies].map(
          (board: Board): RankedPlayer[] => this.ranked(player.username, board),
        ),
      }),
    )
  }

  /**
   * A board with the asking player on top
   * @param username who asked
   * @param board the board
   */
  private ranked(username: string, board: Board): RankedPlayer[] {
    return [RankedPlayer.of({ username, score: board.own }), ...board.top]
  }
}
