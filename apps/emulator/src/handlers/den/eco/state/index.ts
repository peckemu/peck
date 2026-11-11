import { inject, injectable } from '@needle-di/core'
import { EcoRepository } from '@peck/database'
import { EcoRules } from '@peck/game'
import { DenEcoStateIncoming, DenEcoStateOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { UserVar } from '@peck/shared'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { DenEcoSystem } from '../system/index.ts'
import { GameClient } from '../../../../clients/client/index.ts'

/**
 * Describes the den's eco system
 * @class
 */
@injectable()
@signedIn
export class DenEcoStateHandler {
  /**
   * Keeps den eco systems
   */
  private readonly eco = inject<EcoRepository>(EcoRepository)

  /**
   * Keeps eco items powered
   */
  private readonly system = inject<DenEcoSystem>(DenEcoSystem)

  /**
   * Sends the eco system
   * @param session who sent it
   * @param packet the den to describe
   */
  @Guards.limit(10, 5_000)
  @on<DenEcoStateIncoming>(DenEcoStateIncoming)
  public async state(
    session: Session<GameClient>,
    packet: DenEcoStateIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const power = await this.system.settle(player)
    const stored = await this.eco.meter(player.gameId)
    const meter = EcoRules.accrue(
      stored ?? { unredeemed: 0, accruedAt: null },
      power.generation > 0,
      new Date(),
    )
    if (stored) await this.eco.keep(player.gameId, meter)

    const had = player.variables.get(UserVar.EcoGift)?.value ?? 0
    const gift = await this.eco.nextGift(had)

    await client.send<DenEcoStateOutgoing>(
      DenEcoStateOutgoing.of({
        room: packet.room,
        numActiveWindTurbines: power.turbines,
        numActiveSolarPanels: power.solarPanels,
        numConsumerItems: power.consumers.length,
        ecoPowerGeneration: power.generation,
        ecoPowerConsumption: power.consumption,
        ecoScoreRequired: gift?.scoreRequired ?? 0,
        nextRewardBitIndex: gift?.bitIdx ?? -1,
        unredeemedEcoCredits: meter.unredeemed,
        secondsUntilNextEcoCredit: meter.secondsToNext,
      }),
    )
  }
}
