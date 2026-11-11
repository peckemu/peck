import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { HostedParties, RoomManager } from '@peck/game'
import { HostedPartyJoinIncoming, HostedPartyJoinOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { RoomJoinType } from '@peck/shared'

import { GameClient } from '../../../clients/client/index.ts'
import { PartyVenues } from '../venue/index.ts'

/**
 * Goes to a party a player hosts
 * @class
 */
@injectable()
@signedIn
export class HostedPartyJoinHandler {
  /**
   * The parties players host
   */
  private readonly hosted = inject<HostedParties>(HostedParties)

  /**
   * Every room and its instances
   */
  private readonly rooms = inject<RoomManager>(RoomManager)

  /**
   * Puts players in party rooms
   */
  private readonly venues = inject<PartyVenues>(PartyVenues)

  /**
   * Sends them to the party
   * @param session who sent it
   * @param packet the party they want to join
   */
  @on<HostedPartyJoinIncoming>(HostedPartyJoinIncoming)
  public async visit(
    session: Session<GameClient>,
    packet: HostedPartyJoinIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const party = this.hosted.byUuid(packet.hostUuid, Date.now())
    if (!party) {
      return client.send<HostedPartyJoinOutgoing>(
        HostedPartyJoinOutgoing.refused(packet.room, 'NPP'),
      )
    }

    const blocked =
      player.buddies.blocks(party.hostName) ||
      player.buddies.blockedBy.has(party.hostGameId)
    if (blocked) {
      return client.send<HostedPartyJoinOutgoing>(
        HostedPartyJoinOutgoing.refused(packet.room, 'BLK'),
      )
    }

    const from = player.roomId
    const placement = this.rooms.join(player, party.roomName, RoomJoinType.Auto)
    if (!placement.room) {
      return client.send<HostedPartyJoinOutgoing>(
        HostedPartyJoinOutgoing.refused(packet.room, 'DIS'),
      )
    }

    await client.send<HostedPartyJoinOutgoing>(
      HostedPartyJoinOutgoing.joined(packet.room),
    )
    await this.venues.enter(client, placement.room, from)
  }
}
