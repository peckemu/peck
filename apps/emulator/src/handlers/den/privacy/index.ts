import { inject, injectable } from '@needle-di/core'
import { DenRepository } from '@peck/database'
import { DenRules, type Player, RoomManager } from '@peck/game'
import {
  DenKickedOutgoing,
  DenPrivacyIncoming,
  DenPrivacyOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { DenView } from '../view/index.ts'
import { PlayerFinder } from '../../../clients/finder/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Sets den privacy or tells someone's
 * @class
 */
@injectable()
@signedIn
export class DenPrivacyHandler {
  /**
   * Saves dens
   */
  private readonly dens = inject<DenRepository>(DenRepository)

  /**
   * Finds players
   */
  private readonly finder = inject<PlayerFinder>(PlayerFinder)

  /**
   * Every room and its instances
   */
  private readonly rooms = inject<RoomManager>(RoomManager)

  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Shows players dens
   */
  private readonly view = inject<DenView>(DenView)

  /**
   * Sets or tells den privacy
   * @param session who sent it
   * @param packet the new setting
   */
  @Guards.limit(5, 5_000)
  @on<DenPrivacyIncoming>(DenPrivacyIncoming)
  public async privacy(
    session: Session<GameClient>,
    packet: DenPrivacyIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    if (packet.lookup) {
      const owner = await this.finder.find(packet.value)
      return client.send<DenPrivacyOutgoing>(
        DenPrivacyOutgoing.of({
          room: packet.room,
          userName: packet.value,
          privacy: owner?.denPrivacy ?? 0,
        }),
      )
    }

    const privacy = Number(packet.value)
    if (!DenRules.privacy(privacy)) {
      client.log.info({ privacy: packet.value }, 'den privacy refused')
      return
    }

    player.denPrivacy = privacy
    await this.dens.privacy(player.gameId, privacy)
    await this.sendOut(player)
  }

  /**
   * Sends out the visitors no longer let in
   * @param owner The den's owner
   */
  private async sendOut(owner: Player): Promise<void> {
    const den = this.rooms.instancesOf(`den${owner.username}`)[0]
    if (!den) return

    for (const visitor of this.sessions.inRoom(den.id)) {
      if (!visitor.player || DenRules.welcomes(owner, visitor.player)) continue

      await visitor.send<DenKickedOutgoing>(DenKickedOutgoing.of({ room: -1 }))
      await this.view.sendHome(visitor)
    }
  }
}
