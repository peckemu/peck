import { inject, injectable } from '@needle-di/core'
import { type Player } from '@peck/game'
import { PublicChatIncoming, RoomChatOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { ChatKind, isAwayState } from '@peck/shared'
import { Guards, on, type Session } from '@netifyjs/protocol'

import { MinigameTables } from '../../minigame/tables/index.ts'
import { GameClient } from '../../../clients/client/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'

/**
 * The typed chat kinds
 */
const TYPED: ReadonlySet<number> = new Set([
  ChatKind.Free,
  ChatKind.FreeSafeChat,
])

/**
 * Repeats a public chat message to the room
 * @class
 */
@injectable()
@signedIn
export class PublicChatHandler {
  /**
   * Finds the room a player is in
   */
  private readonly clients = inject<ClientManager>(ClientManager)

  /**
   * Seats players at games
   */
  private readonly tables = inject<MinigameTables>(MinigameTables)

  /**
   * Sends a room message
   * @param session who sent it
   * @param packet what they said
   */
  @Guards.limit(5, 1000)
  @on<PublicChatIncoming>(PublicChatIncoming)
  public async chat(
    session: Session<GameClient>,
    packet: PublicChatIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)

    if (packet.kind === ChatKind.Away) return this.away(client, packet)

    if (packet.kind === ChatKind.CustomPvp) {
      return this.tables.host(
        client,
        packet.text === 'on',
        Number(packet.extra),
      )
    }

    const refusal = this.refusal(packet, client.playing)
    if (refusal !== null) {
      client.log.info({ refusal }, 'chat refused')
      return
    }

    await this.clients.roomOf(client).send<RoomChatOutgoing>(
      RoomChatOutgoing.of({
        userId: client.playing.id,
        text: packet.text,
        kind: packet.kind,
        room: packet.room,
      }),
    )
  }

  /**
   * Finds why the player can't chat
   * @param packet The chat packet
   * @param player The player
   * @returns The reason, or null
   */
  /**
   * Shows the room the player's away state
   * @param client who changed it
   * @param packet their new state
   */
  private async away(
    client: GameClient,
    packet: PublicChatIncoming,
  ): Promise<void> {
    const player = client.playing
    const state = Number(packet.text)
    if (packet.text === '' || !isAwayState(state)) {
      client.log.info({ state: packet.text }, 'away state refused')
      return
    }

    player.away = state
    if (player.invisible) return

    await this.clients
      .roomOf(client)
      .send<RoomChatOutgoing>(
        RoomChatOutgoing.away(packet.room, player.id, state),
      )
  }

  private refusal(packet: PublicChatIncoming, player: Player): string | null {
    if (player.invisible) return 'invisible'
    if (TYPED.has(packet.kind) && player.muted()) return 'muted'

    return null
  }
}
