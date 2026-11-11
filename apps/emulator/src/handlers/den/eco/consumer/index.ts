import { inject, injectable } from '@needle-di/core'
import { EcoRules, EcoSwitch, type OwnedDenItem, type Player } from '@peck/game'
import { DenEcoConsumerIncoming, DenEcoConsumerOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { DenEcoSystem } from '../system/index.ts'
import { ClientManager } from '../../../../clients/manager/index.ts'
import { GameClient } from '../../../../clients/client/index.ts'

/**
 * Switches a den eco item on or off
 * @class
 */
@injectable()
@signedIn
export class DenEcoConsumerHandler {
  /**
   * How a den's eco system works
   */
  private readonly rules = inject<EcoRules>(EcoRules)

  /**
   * Keeps eco items powered
   */
  private readonly system = inject<DenEcoSystem>(DenEcoSystem)

  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Switches the eco item
   * @param session who sent it
   * @param packet the eco item
   */
  @Guards.limit(10, 5_000)
  @on<DenEcoConsumerIncoming>(DenEcoConsumerIncoming)
  public async toggle(
    session: Session<GameClient>,
    packet: DenEcoConsumerIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const at = player.denItems.findIndex(
      ({ invIdx }) => invIdx === packet.invIdx,
    )
    const item = player.denItems[at]
    const refusal = this.refusal(item)

    if (refusal !== null || !item) {
      client.log.info({ refusal }, 'eco switch refused')
    } else {
      player.denItems[at] = {
        ...item,
        ecoConsumerState: packet.online ? EcoSwitch.On : EcoSwitch.Off,
      }
    }

    const power = await this.system.settle(
      player,
      refusal === null ? packet.invIdx : -1,
    )

    await client.send<DenEcoConsumerOutgoing>(
      DenEcoConsumerOutgoing.of({
        room: packet.room,
        ecoPointsConsumed: power.consumption,
        ecoScore: power.generation,
        consumers: power.consumers,
      }),
    )

    if (!this.inOwnDen(player)) return

    await this.sessions.broadcast<DenEcoConsumerOutgoing>(
      player.roomId,
      DenEcoConsumerOutgoing.of({
        room: player.roomId,
        ecoPointsConsumed: power.consumption,
        ecoScore: power.generation,
        consumers: power.consumers,
      }),
      client,
    )
  }

  /**
   * Finds why the item can't be switched
   * @param item The den item
   * @returns The reason, or null
   */
  private refusal(item: OwnedDenItem | undefined): string | null {
    if (!item) return 'no such item'
    if (item.categoryId === 0) return 'not placed'
    if (!this.rules.consumes(item.defId)) return 'not an eco item'

    return null
  }

  /**
   * Checks the player is in their own den
   * @param player The player
   * @returns Whether they are
   */
  private inOwnDen(player: Player): boolean {
    return player.room?.template.den?.ownerGameId === player.gameId
  }
}
