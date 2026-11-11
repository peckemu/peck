import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { MinigameRepository, PetRepository } from '@peck/database'
import { MinigameCatalogue, Minigames } from '@peck/game'
import { MinigameMasteryIncoming, MinigameMasteryOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * The mastery points
 */
const MASTERY = 100

/**
 * Gives a pet mastery points for a minigame
 * @class
 */
@injectable()
@signedIn
export class MinigameMasteryHandler {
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
   * Changes pets
   */
  private readonly pets = inject<PetRepository>(PetRepository)

  /**
   * Gives the award
   * @param session who sent it
   * @param packet the game they asked about
   */
  @Guards.limit(5, 5_000)
  @on<MinigameMasteryIncoming>(MinigameMasteryIncoming)
  public async mastery(
    session: Session<GameClient>,
    packet: MinigameMasteryIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const seat = this.minigames.of(player.gameId)
    if (!seat) return

    const serial = seat.masterySerial
    seat.masterySerial = Minigames.serial()

    const award = Minigames.unfoldAward(packet, serial)
    const game = this.games.get(seat.gameDefId)
    const pet = player.petOut(seat.ocean)
    const valid =
      award !== null &&
      pet !== null &&
      award.userId === player.id &&
      award.gameDefId === seat.gameDefId &&
      award.amount === 1 &&
      (game?.petDefId ?? 0) > 0 &&
      pet.defId === game?.petDefId

    let mastered = false
    if (valid) {
      const before = pet.masteryCounter
      const after = await this.pets.master(player.gameId, pet.invId, 1)

      if (after !== null) {
        pet.masteryCounter = after
        mastered = before < MASTERY && after >= MASTERY
        await this.repository.mastery(player.gameId, seat.gameDefId, 1)
      }
    }

    await client.send<MinigameMasteryOutgoing>(
      MinigameMasteryOutgoing.of({
        room: -1,
        serial: seat.masterySerial,
        mastered: mastered ? '1' : '0',
      }),
    )
  }
}
