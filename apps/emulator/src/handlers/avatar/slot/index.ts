import { AvatarSlotIncoming, AvatarSlotOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Buys another animal slot
 * @class
 */
@injectable()
@signedIn
export class AvatarSlotHandler {
  /**
   * Opens the slot
   * @param session who sent it
   * @param packet the slot request
   */
  @on<AvatarSlotIncoming>(AvatarSlotIncoming)
  public async unlock(
    session: Session<GameClient>,
    packet: AvatarSlotIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    if (!player.member) {
      client.log.info({ refusal: 'not a member' }, 'animal slot refused')
      return client.send<AvatarSlotOutgoing>(
        AvatarSlotOutgoing.refused(packet.room),
      )
    }

    await client.send<AvatarSlotOutgoing>(
      AvatarSlotOutgoing.bought(packet.room),
    )
  }
}
