import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import {
  MinigameCatalogue,
  type MinigameTemplate,
  Minigames,
  PetRules,
  type Player,
} from '@peck/game'
import {
  MinigameJoinIncoming,
  MinigameJoinOutgoing,
  MinigameRefusal,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { MinigameTables } from '../tables/index.ts'

/**
 * A game for land animals
 */
const LAND = 1

/**
 * A game for ocean animals
 */
const OCEAN = 2

/**
 * Starts a minigame
 * @class
 */
@injectable()
@signedIn
export class MinigameJoinHandler {
  /**
   * Every minigame
   */
  private readonly games = inject<MinigameCatalogue>(MinigameCatalogue)

  /**
   * The minigame players
   */
  private readonly minigames = inject<Minigames>(Minigames)

  /**
   * Seats players at games
   */
  private readonly tables = inject<MinigameTables>(MinigameTables)

  /**
   * Seats the player
   * @param session who sent it
   * @param packet the game they picked
   */
  @on<MinigameJoinIncoming>(MinigameJoinIncoming)
  public async join(
    session: Session<GameClient>,
    packet: MinigameJoinIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const multiplayer = packet.multiplayer !== 0

    const lobby = this.minigames.lobbyOf(player.gameId)
    if (lobby?.gameDefId === packet.gameDefId && !multiplayer) {
      return this.tables.leaveLobby(client)
    }

    await this.tables.leaveLobby(client)
    await this.tables.dropInvite(client)
    await this.tables.leave(client)

    const game = this.games.get(packet.gameDefId)
    const ocean = PetRules.inOcean(player)
    const refusal = MinigameJoinHandler.refusal(player, game, ocean)

    if (refusal || !game) {
      const [code, value] = refusal ?? [MinigameRefusal.Animal, 0]
      client.log.info({ gameDefId: packet.gameDefId, code }, 'minigame refused')
      return client.send<MinigameJoinOutgoing>(
        MinigameJoinOutgoing.refused(packet.room, code, value),
      )
    }

    if (multiplayer && MinigameTables.waits(game) && player.room) {
      return this.tables.wait(client, game, packet.hostUserId, packet.proModeId)
    }

    await this.tables.play(game, [client], packet.proModeId)
  }

  /**
   * Checks a player can play a game
   * @param player The player
   * @param game The game
   * @param ocean Whether in the ocean
   * @returns The refusal, or null
   */
  private static refusal(
    player: Player,
    game: MinigameTemplate | null,
    ocean: boolean,
  ): readonly [MinigameRefusal, number] | null {
    if (!game || game.readyForPvp || !player.avatar) {
      return [MinigameRefusal.Animal, 0]
    }

    if (game.petDefId > 0 && player.petOut(ocean)?.defId !== game.petDefId) {
      return [MinigameRefusal.Pet, game.petDefId]
    }

    if (game.requiredAvatarType === OCEAN && !ocean) {
      return [MinigameRefusal.Animal, -1]
    }
    if (game.requiredAvatarType === LAND && ocean) {
      return [MinigameRefusal.Animal, 0]
    }

    return null
  }
}
