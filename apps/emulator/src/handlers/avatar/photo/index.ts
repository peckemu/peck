import { inject, injectable } from '@needle-di/core'
import { ShopRepository } from '@peck/database'
import {
  AvatarPhotoCheckIncoming,
  AvatarPhotoCheckOutgoing,
  AvatarPhotoIncoming,
  AvatarPhotoOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * The photo booth price in gems
 */
const PHOTO_COST = 50

/**
 * Pays for a photo booth picture
 * @class
 */
@injectable()
@signedIn
export class AvatarPhotoHandler {
  /**
   * Pays for photos
   */
  private readonly shops = inject<ShopRepository>(ShopRepository)

  /**
   * Takes the gems
   * @param session who sent it
   * @param packet the photo they want
   */
  @Guards.limit(3, 5_000)
  @on<AvatarPhotoIncoming>(AvatarPhotoIncoming)
  public async photo(
    session: Session<GameClient>,
    packet: AvatarPhotoIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const gems = await this.shops.payForPhoto(player.gameId, PHOTO_COST)

    if (gems === null) {
      client.log.info({ refusal: 'cannot afford it' }, 'photo refused')
    } else {
      player.wallet.set('gems', gems)
    }

    await client.send<AvatarPhotoOutgoing>(
      AvatarPhotoOutgoing.of({
        room: packet.room,
        gems: player.wallet.balance('gems'),
      }),
    )
  }
}

/**
 * Asks about a photo booth picture
 * @class
 */
@injectable()
@signedIn
export class AvatarPhotoCheckHandler {
  /**
   * Says whether the player has the gems
   * @param session who sent it
   * @param packet the photo to check
   */
  @Guards.limit(5, 5_000)
  @on<AvatarPhotoCheckIncoming>(AvatarPhotoCheckIncoming)
  public async check(
    session: Session<GameClient>,
    packet: AvatarPhotoCheckIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const gems = player.wallet.balance('gems')

    await client.send<AvatarPhotoCheckOutgoing>(
      gems >= PHOTO_COST
        ? AvatarPhotoCheckOutgoing.affordable(packet.room, gems)
        : AvatarPhotoCheckOutgoing.refused(packet.room),
    )
  }
}
