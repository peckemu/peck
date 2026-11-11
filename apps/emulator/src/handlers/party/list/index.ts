import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { PartyCalendar, PartyCatalogue, RoomManager } from '@peck/game'
import { PartyListIncoming, PartyListOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Lists the parties on and coming
 * @class
 */
@injectable()
@signedIn
export class PartyListHandler {
  /**
   * Every party
   */
  private readonly parties = inject<PartyCatalogue>(PartyCatalogue)

  /**
   * When the parties are on
   */
  private readonly calendar = inject<PartyCalendar>(PartyCalendar)

  /**
   * Every room and its instances
   */
  private readonly rooms = inject<RoomManager>(RoomManager)

  /**
   * Sends the parties the client knows
   * @param session who sent it
   * @param packet the list request
   */
  @on<PartyListIncoming>(PartyListIncoming)
  public async list(
    session: Session<GameClient>,
    packet: PartyListIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const listed = this.calendar.listing(Date.now(), (defId) => {
      const party = this.parties.get(defId)
      if (!party || party.isCustom) return false

      return party.isGame || this.rooms.byDefId(party.roomDefId) !== null
    })

    await client.send<PartyListOutgoing>(
      PartyListOutgoing.of({ room: packet.room, parties: listed }),
    )
  }
}
