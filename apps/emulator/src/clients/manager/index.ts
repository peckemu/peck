import { inject, injectable } from '@needle-di/core'
import { type Avatar, type Player, RoomManager } from '@peck/game'
import { type Clients, PluginEvents } from '@peck/plugins'
import {
  AvatarDetails,
  AvatarJoinedOutgoing,
  AvatarLeftOutgoing,
  ItemWornOutgoing,
  RoomChatOutgoing,
} from '@peck/packets'
import { AwayState } from '@peck/shared'
import { type OutgoingPacket } from '@peck/protocol'
import { type Logger } from '@peck/logger'
import { SmartFoxProtocol } from '@peck/protocol'
import { EncoderError } from '@netifyjs/netify'

import { GameClient } from '../../clients/client/index.ts'
import { Room } from '../room/index.ts'
import { type Transport } from '../../network/transport/index.ts'
import { LoggerToken } from '../../tokens/index.ts'

/**
 * Every open session
 * @class
 */
@injectable()
export class ClientManager implements Clients {
  /**
   * The sessions by id
   */
  private readonly sessions = new Map<number, GameClient>()

  /**
   * The logger
   */
  private readonly logger = inject<Logger>(LoggerToken)

  /**
   * Writes each session's packets as frames
   */
  private readonly protocol = inject<SmartFoxProtocol>(SmartFoxProtocol)

  /**
   * Every room and its instances
   */
  private readonly rooms = inject<RoomManager>(RoomManager)

  /**
   * The plugin events
   */
  private readonly events = inject<PluginEvents>(PluginEvents)

  /**
   * The next session id
   */
  private nextId = 1

  /**
   * The number of logged in players
   */
  public get players(): number {
    let count = 0
    for (const session of this.sessions.values()) if (session.player) count++

    return count
  }

  /**
   * The number of open sessions
   */
  public get size(): number {
    return this.sessions.size
  }

  /**
   * Opens a session on a connection
   * @param transport The connection
   * @returns The new session
   */
  public open(transport: Transport): GameClient {
    const id = this.nextId++
    const session = new GameClient(
      id,
      transport,
      this.logger.child({ session: id }),
      this.protocol,
    )
    this.sessions.set(session.id, session)
    return session
  }

  /**
   * The room a client is in, to send to
   * @param client who's in it
   */
  public roomOf(client: GameClient): Room {
    return new Room(client, this)
  }

  /**
   * Removes a closed session
   * @param session The session
   */
  public remove(session: GameClient): void {
    this.sessions.delete(session.id)
    if (!session.player) return

    void this.leave(session).then(() => this.events.emit('logout', session))
  }

  /**
   * Takes a player out of their room
   * @param session The player's session
   * @returns Once the room is told
   */
  public async leave(session: GameClient): Promise<void> {
    const { player } = session
    if (!player?.room) return

    const roomId = player.roomId
    this.rooms.leave(player)

    await this.hide(session, roomId)
    await this.events.emit('leave', session, roomId)
  }

  /**
   * Finishes a move into a new room
   * @param session The player's session
   * @param from Their old room, or -1
   * @returns Once the old room is told
   */
  public async arrive(session: GameClient, from: number): Promise<void> {
    const { player } = session
    if (!player) return

    await this.hide(session, from)
    if (from === player.roomId) return

    if (from !== -1) await this.events.emit('leave', session, from)
    await this.events.emit('join', session, player.roomId)
  }

  /**
   * Shows a player in their room
   * @param session The player's session
   * @returns Once they are all sent
   */
  public async introduce(session: GameClient): Promise<void> {
    const roomId = session.player?.roomId ?? -1

    for (const other of this.inRoom(roomId)) {
      const { player } = other
      if (other === session || !player?.shown || !player.avatar) continue

      await session.send<AvatarJoinedOutgoing>(
        ClientManager.joined(roomId, player, player.avatar),
      )
      await session.send<ItemWornOutgoing>(
        ClientManager.worn(roomId, player, player.avatar),
      )
      if (player.away !== AwayState.Back) {
        await session.send<RoomChatOutgoing>(
          RoomChatOutgoing.away(roomId, player.id, player.away),
        )
      }
    }
  }

  /**
   * Shows a player to their room
   * @param session The player's session
   * @returns Once the room is told
   */
  public async show(session: GameClient): Promise<void> {
    const { player } = session
    if (!player?.avatar || player.shown || player.invisible) return

    const { avatar, roomId } = player
    player.shown = true

    const joined = ClientManager.joined(roomId, player, avatar)
    const worn = ClientManager.worn(roomId, player, avatar)

    await this.broadcast<AvatarJoinedOutgoing>(roomId, joined, session)
    await this.broadcast<ItemWornOutgoing>(roomId, worn, session)
    if (player.away !== AwayState.Back) {
      await this.broadcast<RoomChatOutgoing>(
        roomId,
        RoomChatOutgoing.away(roomId, player.id, player.away),
        session,
      )
    }
  }

  /**
   * Tells a room a player has gone
   * @param session The player's session
   * @param roomId The room to tell
   * @returns Once the room is told
   */
  public async hide(session: GameClient, roomId?: number): Promise<void> {
    const { player } = session
    if (!player?.shown) return

    player.shown = false

    const room = roomId ?? player.roomId
    await this.broadcast<AvatarLeftOutgoing>(
      room,
      AvatarLeftOutgoing.of({ room, userId: player.id }),
      session,
    )
  }

  /**
   * Finds a session by username
   * @param username The player's username
   * @returns The session, or null
   */
  public byUsername(username: string): GameClient | null {
    const wanted = username.toLowerCase()

    for (const session of this.sessions.values()) {
      if (session.player?.username.toLowerCase() === wanted) return session
    }

    return null
  }

  /**
   * Finds a session by id
   * @param id The session id
   * @returns The session, or null
   */
  public get(id: number): GameClient | null {
    return this.sessions.get(id) ?? null
  }

  /**
   * Finds a player's session
   * @param gameId The player's id in the database
   * @returns The session, or null
   */
  public byPlayer(gameId: number): GameClient | null {
    for (const session of this.sessions.values()) {
      if (session.player?.gameId === gameId) return session
    }
    return null
  }

  /**
   * Finds an account's sessions
   * @param accountId The account
   * @returns The sessions
   */
  public byAccount(accountId: string): GameClient[] {
    return [...this.sessions.values()].filter(
      (session) => session.player?.accountId === accountId,
    )
  }

  /**
   * Lists the sessions in a room
   * @param roomId The room id
   * @returns The sessions in it
   */
  public inRoom(roomId: number): GameClient[] {
    return [...this.sessions.values()].filter(
      (session) => session.player?.roomId === roomId,
    )
  }

  /**
   * Sends a packet to a room
   * @param roomId The room id
   * @param packet The packet
   * @param except A session to leave out
   * @returns Once sent
   */
  public async broadcast<T extends OutgoingPacket>(
    roomId: number,
    packet: T,
    except?: GameClient,
  ): Promise<void> {
    const frame = this.protocol.text(packet)
    if (frame === null) throw new EncoderError('Packet has no SmartFox format')

    const sends = this.inRoom(roomId)
      .filter((session) => session !== except)
      .map((session) => session.write(frame))
    await Promise.allSettled(sends)
  }

  /**
   * Shows a player's avatar to a room
   * @param roomId room it appears in
   * @param player whose avatar it is
   * @param avatar the avatar
   */
  private static joined(
    roomId: number,
    player: Player,
    avatar: Avatar,
  ): AvatarJoinedOutgoing {
    const [color1, color2, color3] = avatar.colors
    const pet = player.petOut(player.room?.template.enviroType === 1)
    const hosted = player.hostedGame

    return AvatarJoinedOutgoing.of({
      room: roomId,
      userId: player.id,
      x: player.position.x,
      y: player.position.y,
      animation: player.animation,
      userName: player.username,
      uuid: player.uuid,
      perUserAvId: avatar.perUserId,
      avName: avatar.name,
      avTypeId: avatar.typeId,
      customAvId: avatar.customId,
      color1,
      color2,
      color3,
      questLevel: avatar.questLevel,
      details:
        AvatarDetails.Plain |
        (pet ? AvatarDetails.Pet : 0) |
        (hosted === null ? 0 : AvatarDetails.HostedGame),
      accountType: player.accountType,
      nameBar: player.nameBarData,
      pet,
      hostedGame: hosted,
    })
  }

  /**
   * What a player's avatar wears, for its room
   * @param roomId room it appears in
   * @param player whose avatar it is
   * @param avatar the avatar
   */
  private static worn(
    roomId: number,
    player: Player,
    avatar: Avatar,
  ): ItemWornOutgoing {
    return ItemWornOutgoing.of({
      room: roomId,
      perUserAvId: avatar.perUserId,
      userName: player.username,
      patternDefId: avatar.patternDefId,
      eyesDefId: avatar.eyesDefId,
      items: player.worn(avatar),
    })
  }

  /**
   * Iterates over the open sessions
   * @returns The iterator
   */
  public [Symbol.iterator](): Iterator<GameClient> {
    return this.sessions.values()
  }
}
